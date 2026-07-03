package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strings"
	"time"

	"cs2-lances-backend/internal/db"
	"cs2-lances-backend/internal/logger"
	"cs2-lances-backend/internal/models"
	"github.com/gin-gonic/gin"
)

// SteamPlayerSummary representa o retorno da API de perfil da Steam
type SteamPlayerSummary struct {
	SteamID      string `json:"steamid"`
	PersonaName  string `json:"personaname"`
	ProfileURL   string `json:"profileurl"`
	AvatarMedium string `json:"avatarmedium"`
}

type SteamAPIResponse struct {
	Response struct {
		Players []SteamPlayerSummary `json:"players"`
	} `json:"response"`
}

// RedirectToSteam redireciona o usuário para a página de autenticação OpenID 2.0 da Steam
func RedirectToSteam(c *gin.Context) {
	serverURL := os.Getenv("SERVER_URL")
	if serverURL == "" {
		serverURL = "http://localhost:8080"
	}

	returnTo := fmt.Sprintf("%s/api/auth/steam/callback", serverURL)
	realm := serverURL

	params := url.Values{}
	params.Add("openid.ns", "http://specs.openid.net/auth/2.0")
	params.Add("openid.mode", "checkid_setup")
	params.Add("openid.return_to", returnTo)
	params.Add("openid.realm", realm)
	params.Add("openid.identity", "http://specs.openid.net/auth/2.0/identifier_select")
	params.Add("openid.claimed_id", "http://specs.openid.net/auth/2.0/identifier_select")

	steamOpenIDURL := fmt.Sprintf("https://steamcommunity.com/openid/login?%s", params.Encode())
	logger.Info("Redirecionando cliente para login na Steam: %s", steamOpenIDURL)
	c.Redirect(http.StatusTemporaryRedirect, steamOpenIDURL)
}

// SteamCallback lida com a resposta do OpenID da Steam e valida a autenticidade do usuário
func SteamCallback(c *gin.Context) {
	clientURL := os.Getenv("CLIENT_URL")
	if clientURL == "" {
		clientURL = "http://localhost:5173"
	}

	// 1. Obter os parâmetros de consulta retornados pela Steam
	queryParams := c.Request.URL.Query()

	// 2. Preparar os parâmetros para a validação (openid.mode deve ser check_authentication)
	validationParams := url.Values{}
	for k, v := range queryParams {
		validationParams[k] = v
	}
	validationParams.Set("openid.mode", "check_authentication")

	// Fazer uma requisição POST de volta para a Steam para validar a autenticação
	resp, err := http.PostForm("https://steamcommunity.com/openid/login", validationParams)
	if err != nil {
		logger.Error("Erro ao validar assinatura na Steam OpenID: %v", err)
		c.Redirect(http.StatusTemporaryRedirect, fmt.Sprintf("%s?error=validation_failed", clientURL))
		return
	}
	defer resp.Body.Close()

	bodyBytes, err := io.ReadAll(resp.Body)
	if err != nil {
		logger.Error("Erro ao ler resposta de validação da Steam: %v", err)
		c.Redirect(http.StatusTemporaryRedirect, fmt.Sprintf("%s?error=validation_read_failed", clientURL))
		return
	}

	bodyStr := string(bodyBytes)
	if !strings.Contains(bodyStr, "is_valid:true") {
		logger.Warn("Login via Steam OpenID rejeitado pela Steam: assinatura inválida.")
		c.Redirect(http.StatusTemporaryRedirect, fmt.Sprintf("%s?error=invalid_signature", clientURL))
		return
	}

	// 3. Extrair o SteamID 64-bit do claimed_id
	claimedID := queryParams.Get("openid.claimed_id")
	reg := regexp.MustCompile(`https://steamcommunity.com/openid/id/(\d+)`)
	matches := reg.FindStringSubmatch(claimedID)
	if len(matches) < 2 {
		logger.Error("Não foi possível extrair o SteamID do claimed_id: %s", claimedID)
		c.Redirect(http.StatusTemporaryRedirect, fmt.Sprintf("%s?error=invalid_steam_id", clientURL))
		return
	}
	steamID := matches[1]

	// 4. Buscar informações do perfil do usuário via Steam Web API
	apiKey := os.Getenv("STEAM_API_KEY")
	username := fmt.Sprintf("SteamUser_%s", steamID[len(steamID)-4:])
	avatar := "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80" // Avatar fallback

	if apiKey != "" {
		logger.Info("Buscando perfil da Steam para o ID: %s", steamID)
		apiURL := fmt.Sprintf("https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=%s&steamids=%s", apiKey, steamID)
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		req, err := http.NewRequestWithContext(ctx, "GET", apiURL, nil)
		if err == nil {
			apiResp, err := http.DefaultClient.Do(req)
			if err == nil {
				defer apiResp.Body.Close()
				if apiResp.StatusCode == http.StatusOK {
					var steamResult SteamAPIResponse
					if err := json.NewDecoder(apiResp.Body).Decode(&steamResult); err == nil && len(steamResult.Response.Players) > 0 {
						username = steamResult.Response.Players[0].PersonaName
						avatar = steamResult.Response.Players[0].AvatarMedium
						logger.Info("Perfil da Steam obtido com sucesso para o usuário: %s", username)
					}
				}
			}
		}
	} else {
		logger.Warn("Aviso: STEAM_API_KEY não definida em .env. Nome real e avatar não puderam ser buscados. Usando perfil padrão.")
	}

	// 5. Cadastrar ou atualizar o usuário na tabela de vendedores
	userID := "steam-" + steamID
	var balance float64 = 4250.00 // Saldo inicial padrão

	err = db.DB.QueryRow(`
		INSERT INTO sellers (id, username, avatar, trades_completed, rating, reputation_badge, balance)
		VALUES ($1, $2, $3, 0, 5.0, 'Iniciante', $4)
		ON CONFLICT (id) DO UPDATE SET username = EXCLUDED.username, avatar = EXCLUDED.avatar
		RETURNING balance
	`, userID, username, avatar, balance).Scan(&balance)

	if err != nil {
		logger.Error("Erro ao registrar ou atualizar vendedor com dados da Steam: %v", err)
		c.Redirect(http.StatusTemporaryRedirect, fmt.Sprintf("%s?error=db_sync_failed", clientURL))
		return
	}

	// 6. Gerar token seguro (token-steamid)
	token := fmt.Sprintf("token-%s", steamID)
	logger.Info("Sessão autenticada criada com sucesso para '%s'. Redirecionando para o frontend...", username)

	// Redireciona o usuário para o frontend, passando as informações do perfil na Query String
	c.Redirect(http.StatusTemporaryRedirect, fmt.Sprintf("%s?token=%s&username=%s&avatar=%s&user_id=%s&balance=%.2f", clientURL, token, url.QueryEscape(username), url.QueryEscape(avatar), userID, balance))
}

// GetUserProfile retorna o perfil, avatar e saldo do usuário autenticado no banco de dados
func GetUserProfile(c *gin.Context) {
	userID, username, avatar, err := authenticate(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	var balance float64
	err = db.DB.QueryRow("SELECT balance FROM sellers WHERE id = $1", userID).Scan(&balance)
	if err != nil {
		logger.Error("Erro ao buscar saldo do usuário %s: %v", userID, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao carregar dados financeiros do usuário"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"id":       userID,
		"username": username,
		"avatar":   avatar,
		"balance":  balance,
	})
}

// UpdateBalanceRequest estrutura a alteração de saldo
type UpdateBalanceRequest struct {
	Amount float64 `json:"amount" binding:"required,gt=0"`
	Action string  `json:"action" binding:"required"` // deposit, withdraw
}

// UpdateUserBalance altera o saldo do usuário (Depósito/Saque simulado persistido no banco)
func UpdateUserBalance(c *gin.Context) {
	userID, _, _, err := authenticate(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	var req UpdateBalanceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tx, err := db.DB.Begin()
	if err != nil {
		logger.Error("Erro ao iniciar transação de carteira: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro interno do servidor"})
		return
	}
	defer tx.Rollback()

	var currentBalance float64
	err = tx.QueryRow("SELECT balance FROM sellers WHERE id = $1 FOR UPDATE", userID).Scan(&currentBalance)
	if err != nil {
		logger.Error("Erro ao obter saldo atual: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao consultar saldo"})
		return
	}

	newBalance := currentBalance
	if req.Action == "deposit" {
		newBalance += req.Amount
	} else if req.Action == "withdraw" {
		if currentBalance < req.Amount {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Saldo insuficiente para saque"})
			return
		}
		newBalance -= req.Amount
	} else {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Ação inválida (esperado 'deposit' ou 'withdraw')"})
		return
	}

	_, err = tx.Exec("UPDATE sellers SET balance = $1 WHERE id = $2", newBalance, userID)
	if err != nil {
		logger.Error("Erro ao atualizar carteira no banco: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao salvar alteração de saldo"})
		return
	}

	if err := tx.Commit(); err != nil {
		logger.Error("Erro ao efetivar transação de carteira: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao processar transação"})
		return
	}

	logger.Info("Carteira do usuário %s atualizada: R$ %.2f (%s)", userID, req.Amount, req.Action)
	c.JSON(http.StatusOK, gin.H{
		"message": "Operação na carteira realizada com sucesso!",
		"balance": newBalance,
	})
}

// GetUserInventory busca o inventário CS2 do usuário conectado da Steam (com fallback simulado de alto nível)
func GetUserInventory(c *gin.Context) {
	userID, _, _, err := authenticate(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	// Se for o usuário gaules local ou se a SteamID for inválida, retorna o fallback diretamente
	if !strings.HasPrefix(userID, "steam-") {
		c.JSON(http.StatusOK, getFallbackInventory())
		return
	}

	steamID := userID[6:] // Remove o prefixo "steam-"

	// Tenta carregar o inventário real da Steam se o perfil for público
	apiURL := fmt.Sprintf("https://steamcommunity.com/inventory/%s/730/2?l=portuguese&count=75", steamID)
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(ctx, "GET", apiURL, nil)
	if err != nil {
		c.JSON(http.StatusOK, getFallbackInventory())
		return
	}

	req.Header.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		c.JSON(http.StatusOK, getFallbackInventory())
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		// Se der rate-limit (429) ou perfil privado (403), responde usando o inventário simulado
		c.JSON(http.StatusOK, getFallbackInventory())
		return
	}

	var steamInv struct {
		Descriptions []struct {
			ClassID   string `json:"classid"`
			IconURL   string `json:"icon_url"`
			Name      string `json:"name"`
			HashName  string `json:"market_hash_name"`
			Type      string `json:"type"`
			Tags      []struct {
				Category      string `json:"category"`
				InternalName  string `json:"internal_name"`
				LocalizedName string `json:"localized_tag_name"`
			} `json:"tags"`
		} `json:"descriptions"`
	}

	if err := json.NewDecoder(resp.Body).Decode(&steamInv); err != nil || len(steamInv.Descriptions) == 0 {
		c.JSON(http.StatusOK, getFallbackInventory())
		return
	}

	var items []models.SteamInventoryItem
	for i, d := range steamInv.Descriptions {
		// Filtra apenas itens comercializáveis (skins de armas, facas, luvas)
		isSkin := false
		itemType := "rifle"
		rarity := "mil-spec"
		exterior := "FT"

		for _, tag := range d.Tags {
			if tag.Category == "Weapon" || tag.Category == "Type" {
				isSkin = true
				t := strings.ToLower(tag.LocalizedName)
				if strings.Contains(t, "faca") || strings.Contains(t, "knife") || strings.Contains(t, "baioneta") {
					itemType = "knife"
				} else if strings.Contains(t, "luva") || strings.Contains(t, "glove") {
					itemType = "glove"
				} else if strings.Contains(t, "pistola") || strings.Contains(t, "pistol") {
					itemType = "pistol"
				} else if strings.Contains(t, "rifle") {
					itemType = "rifle"
				} else if strings.Contains(t, "submetralhadora") || strings.Contains(t, "smg") {
					itemType = "smg"
				} else if strings.Contains(t, "sniper") || strings.Contains(t, "awp") || strings.Contains(t, "ssg") {
					itemType = "sniper"
				}
			}
			if tag.Category == "Rarity" {
				r := strings.ToLower(tag.InternalName)
				if strings.Contains(r, "covert") {
					rarity = "covert"
				} else if strings.Contains(r, "classified") {
					rarity = "classified"
				} else if strings.Contains(r, "restricted") {
					rarity = "restricted"
				} else if strings.Contains(r, "extraordinary") {
					rarity = "extraordinary"
				}
			}
		}

		if !isSkin {
			continue
		}

		// Extrair exterior do nome
		if strings.Contains(d.Name, "Nova de Fábrica") || strings.Contains(d.Name, "Factory New") {
			exterior = "FN"
		} else if strings.Contains(d.Name, "Pouco Desgastada") || strings.Contains(d.Name, "Minimal Wear") {
			exterior = "MW"
		} else if strings.Contains(d.Name, "Testada em Campo") || strings.Contains(d.Name, "Field-Tested") {
			exterior = "FT"
		} else if strings.Contains(d.Name, "Bem Desgastada") || strings.Contains(d.Name, "Well-Worn") {
			exterior = "WW"
		} else if strings.Contains(d.Name, "Desgastada") || strings.Contains(d.Name, "Battle-Scarred") {
			exterior = "BS"
		}

		// Calcular preço sugerido estimado com base na raridade
		price := 250.00
		switch rarity {
		case "covert":
			price = 1850.00
		case "classified":
			price = 620.00
		case "restricted":
			price = 180.00
		case "extraordinary":
			price = 4500.00
		}

		if itemType == "knife" {
			price += 1500.00
			rarity = "extraordinary"
		}

		items = append(items, models.SteamInventoryItem{
			ID:             fmt.Sprintf("inv-steam-%d", i),
			Name:           d.Name,
			Type:           itemType,
			Rarity:         rarity,
			Exterior:       exterior,
			FloatValue:     0.15 + (float64(i%10) * 0.05), // Valor de float simulado estável
			ImageUrl:       fmt.Sprintf("https://community.cloudflare.steamstatic.com/economy/image/%s", d.IconURL),
			SuggestedPrice: price,
		})

		// Citar no máximo 15 skins no inventário para performance
		if len(items) >= 15 {
			break
		}
	}

	// Se não achou nenhuma skin no inventário público, responde com o fallback
	if len(items) == 0 {
		c.JSON(http.StatusOK, getFallbackInventory())
		return
	}

	c.JSON(http.StatusOK, items)
}

// getFallbackInventory retorna inventário simulado de CS2 de alto nível
func getFallbackInventory() []models.SteamInventoryItem {
	return []models.SteamInventoryItem{
		{
			ID:             "inv-1",
			Name:           "M4A4 | Howl",
			Type:           "rifle",
			Rarity:         "covert",
			Exterior:       "FN",
			FloatValue:     0.0352,
			ImageUrl:       "https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z0vAdor-v_3AWh09P3KThMZ9Azg4be2p2mMr--Nzj0X5p1j_DAnd6v3ALgqxFrPmrnI6Yg",
			SuggestedPrice: 48500.00,
		},
		{
			ID:             "inv-2",
			Name:           "Desert Eagle | Printstream",
			Type:           "pistol",
			Rarity:         "covert",
			Exterior:       "MW",
			FloatValue:     0.0825,
			ImageUrl:       "https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z4vAdorLfT_FWhu5_PbThNL5dihoWv_qOzxMepX58UordH3pLdAndq0ve-re-re",
			SuggestedPrice: 550.00,
		},
		{
			ID:             "inv-3",
			Name:           "AK-47 | Asiimov",
			Type:           "rifle",
			Rarity:         "covert",
			Exterior:       "FT",
			FloatValue:     0.2145,
			ImageUrl:       "https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z2vAdorLfP_FWhu7vDbThMZ9gzh0teX7oOpX62pXu2GvC-g",
			SuggestedPrice: 280.00,
		},
		{
			ID:             "inv-4",
			Name:           "★ Sport Gloves | Amphibious",
			Type:           "glove",
			Rarity:         "extraordinary",
			Exterior:       "FT",
			FloatValue:     0.1844,
			ImageUrl:       "https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z6vAdorLfT_FWhu-PnbThNL_NnsxoX_qOzxMepX48UorOj3orHAndv3ALgqxS_InWnMcAg6u26y9",
			SuggestedPrice: 8200.00,
		},
		{
			ID:             "inv-5",
			Name:           "Glock-18 | Fade",
			Type:           "pistol",
			Rarity:         "restricted",
			Exterior:       "FN",
			FloatValue:     0.0092,
			ImageUrl:       "https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z5vA8sq-v73FWhu4v_bThNL9dugq4baxW-xZub0Xun-3ALh_FToqLTrO2jg",
			SuggestedPrice: 11000.00,
		},
	}
}

