package handlers

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"

	"cs2-lances-backend/internal/db"
	"cs2-lances-backend/internal/logger"
	"cs2-lances-backend/internal/models"

	"github.com/gin-gonic/gin"
)

// Helper: Gera um ID aleatório simples se necessário
func generateID(prefix string) string {
	return fmt.Sprintf("%s-%d", prefix, time.Now().UnixNano()/1e6)
}

// GetAuctions retorna todos os leilões ativos com dados populados (vendedor, stickers, historico, lances)
func GetAuctions(c *gin.Context) {
	// Query principal para obter leilões e vendedores
	query := `
		SELECT 
			a.id, a.starting_price, a.buy_now_price, a.current_bid, a.end_time, 
			a.is_flash, a.flash_duration_minutes, a.is_highlighted, a.status, 
			a.watchlist_count, a.created_at,
			a.item_name, a.item_type, a.item_rarity, a.item_exterior, 
			a.item_float_value, a.item_image_url, a.item_valuation_trend, 
			a.item_paint_seed, a.item_paint_index,
			s.id, s.username, s.avatar, s.trades_completed, s.rating, s.reputation_badge
		FROM auctions a
		JOIN sellers s ON a.seller_id = s.id
		ORDER BY a.end_time ASC
	`

	rows, err := db.DB.Query(query)
	if err != nil {
		logger.Error("Erro ao buscar leilões: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro interno do servidor"})
		return
	}
	defer rows.Close()

	var auctions []models.Auction
	var auctionIDs []string

	for rows.Next() {
		var a models.Auction
		var s models.Seller
		var item models.CSItem

		err := rows.Scan(
			&a.ID, &a.StartingPrice, &a.BuyNowPrice, &a.CurrentBid, &a.EndTime,
			&a.IsFlash, &a.FlashDurationMinutes, &a.IsHighlighted, &a.Status,
			&a.WatchlistCount, &a.CreatedAt,
			&item.Name, &item.Type, &item.Rarity, &item.Exterior,
			&item.FloatValue, &item.ImageUrl, &item.ValuationTrend,
			&item.PaintSeed, &item.PaintIndex,
			&s.ID, &s.Username, &s.Avatar, &s.TradesCompleted, &s.Rating, &s.ReputationBadge,
		)
		if err != nil {
			logger.Error("Erro ao escanear leilão: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao carregar dados"})
			return
		}

		item.ID = "skin-" + a.ID
		a.Item = item
		a.Seller = s
		a.Bids = []models.Bid{}
		a.Item.Stickers = []models.Sticker{}
		a.Item.PriceHistory = []models.HistoricalPrice{}

		auctions = append(auctions, a)
		auctionIDs = append(auctionIDs, a.ID)
	}

	if len(auctions) == 0 {
		c.JSON(http.StatusOK, []models.Auction{})
		return
	}

	// Buscar stickers em lote
	stickersMap, err := fetchStickersForAuctions(auctionIDs)
	if err != nil {
		logger.Error("Erro ao buscar stickers: %v", err)
	}

	// Buscar histórico de preços em lote
	historyMap, err := fetchPriceHistoryForAuctions(auctionIDs)
	if err != nil {
		logger.Error("Erro ao buscar histórico de preços: %v", err)
	}

	// Buscar lances em lote
	bidsMap, err := fetchBidsForAuctions(auctionIDs)
	if err != nil {
		logger.Error("Erro ao buscar lances: %v", err)
	}

	// Popular os leilões
	for i := range auctions {
		id := auctions[i].ID
		if stickers, ok := stickersMap[id]; ok {
			auctions[i].Item.Stickers = stickers
		}
		if history, ok := historyMap[id]; ok {
			auctions[i].Item.PriceHistory = history
		}
		if bids, ok := bidsMap[id]; ok {
			auctions[i].Bids = bids
		}
	}

	c.JSON(http.StatusOK, auctions)
}

// GetAuctionByID retorna detalhes de um leilão individual
func GetAuctionByID(c *gin.Context) {
	id := c.Param("id")

	query := `
		SELECT 
			a.id, a.starting_price, a.buy_now_price, a.current_bid, a.end_time, 
			a.is_flash, a.flash_duration_minutes, a.is_highlighted, a.status, 
			a.watchlist_count, a.created_at,
			a.item_name, a.item_type, a.item_rarity, a.item_exterior, 
			a.item_float_value, a.item_image_url, a.item_valuation_trend, 
			a.item_paint_seed, a.item_paint_index,
			s.id, s.username, s.avatar, s.trades_completed, s.rating, s.reputation_badge
		FROM auctions a
		JOIN sellers s ON a.seller_id = s.id
		WHERE a.id = $1
	`

	var a models.Auction
	var s models.Seller
	var item models.CSItem

	err := db.DB.QueryRow(query, id).Scan(
		&a.ID, &a.StartingPrice, &a.BuyNowPrice, &a.CurrentBid, &a.EndTime,
		&a.IsFlash, &a.FlashDurationMinutes, &a.IsHighlighted, &a.Status,
		&a.WatchlistCount, &a.CreatedAt,
		&item.Name, &item.Type, &item.Rarity, &item.Exterior,
		&item.FloatValue, &item.ImageUrl, &item.ValuationTrend,
		&item.PaintSeed, &item.PaintIndex,
		&s.ID, &s.Username, &s.Avatar, &s.TradesCompleted, &s.Rating, &s.ReputationBadge,
	)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "Leilão não encontrado"})
		return
	} else if err != nil {
		logger.Error("Erro ao buscar leilão %s: %v", id, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro interno do servidor"})
		return
	}

	item.ID = "skin-" + a.ID
	a.Item = item
	a.Seller = s

	// Carregar sub-entidades
	stickersMap, _ := fetchStickersForAuctions([]string{id})
	if stickers, ok := stickersMap[id]; ok {
		a.Item.Stickers = stickers
	} else {
		a.Item.Stickers = []models.Sticker{}
	}

	historyMap, _ := fetchPriceHistoryForAuctions([]string{id})
	if history, ok := historyMap[id]; ok {
		a.Item.PriceHistory = history
	} else {
		a.Item.PriceHistory = []models.HistoricalPrice{}
	}

	bidsMap, _ := fetchBidsForAuctions([]string{id})
	if bids, ok := bidsMap[id]; ok {
		a.Bids = bids
	} else {
		a.Bids = []models.Bid{}
	}

	c.JSON(http.StatusOK, a)
}

// CreateAuction cria um novo anúncio de leilão
func CreateAuction(c *gin.Context) {
	sellerID, _, _, err := authenticate(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	var req models.CreateAuctionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	auctionID := generateID("auc")
	logger.Info("Buscando imagem oficial da Steam para a skin: %s", req.ItemName)
	if steamImg := getSteamImageURL(req.ItemName); steamImg != "" {
		logger.Info("Imagem encontrada e atualizada via Steam CDN!")
		req.ItemImageUrl = steamImg
	} else {
		logger.Warn("Não foi possível obter imagem da Steam para '%s', utilizando fallback original.", req.ItemName)
	}

	// Calcular end_time
	endTime := time.Now().Add(time.Duration(req.DurationMinutes) * time.Minute)

	tx, err := db.DB.Begin()
	if err != nil {
		logger.Error("Erro ao iniciar transação de criação de leilão: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro interno do servidor"})
		return
	}
	defer tx.Rollback()

	// Inserir leilão
	queryAuction := `
		INSERT INTO auctions (
			id, seller_id, item_name, item_type, item_rarity, item_exterior, 
			item_float_value, item_image_url, item_valuation_trend, item_paint_seed, 
			item_paint_index, starting_price, buy_now_price, current_bid, end_time, 
			is_flash, flash_duration_minutes, is_highlighted, status, watchlist_count, created_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
	`
	_, err = tx.Exec(
		queryAuction,
		auctionID, sellerID, req.ItemName, req.ItemType, req.ItemRarity, req.ItemExterior,
		req.ItemFloatValue, req.ItemImageUrl, 0.0, req.ItemPaintSeed,
		req.ItemPaintIndex, req.StartingPrice, req.BuyNowPrice, req.StartingPrice, endTime,
		req.IsFlash, req.FlashDurationMinutes, req.IsHighlighted, "active", 0, time.Now(),
	)
	if err != nil {
		logger.Error("Erro ao criar leilão no DB: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao criar leilão"})
		return
	}

	// Inserir stickers associados
	for i, stk := range req.Stickers {
		stkID := fmt.Sprintf("stk-%s-%d", auctionID, i)
		querySticker := `INSERT INTO stickers (id, auction_id, name, image, price) VALUES ($1, $2, $3, $4, $5)`
		_, err = tx.Exec(querySticker, stkID, auctionID, stk.Name, stk.Image, stk.Price)
		if err != nil {
			logger.Error("Erro ao inserir sticker %s: %v", stk.Name, err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao registrar adesivos"})
			return
		}
	}

	// Inserir primeiro ponto de histórico de preço correspondente ao preço inicial
	histID := fmt.Sprintf("ph-%s-init", auctionID)
	dateStr := time.Now().Format("02/01") // dd/mm
	queryHistory := `INSERT INTO price_histories (id, auction_id, date, price) VALUES ($1, $2, $3, $4)`
	_, err = tx.Exec(queryHistory, histID, auctionID, dateStr, req.StartingPrice)
	if err != nil {
		logger.Error("Erro ao inserir histórico inicial: %v", err)
	}

	if err := tx.Commit(); err != nil {
		logger.Error("Erro ao commitar criação de leilão: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao salvar dados"})
		return
	}

	logger.Info("Leilão %s da skin '%s' anunciado com sucesso!", auctionID, req.ItemName)
	c.JSON(http.StatusCreated, gin.H{"id": auctionID, "message": "Leilão anunciado com sucesso!"})
}

// PlaceBid registra um novo lance no leilão
func PlaceBid(c *gin.Context) {
	bidderID, bidderName, bidderAvatar, err := authenticate(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	auctionID := c.Param("id")
	var req models.PlaceBidRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Força o nome e o avatar do usuário autenticado para segurança
	req.BidderName = bidderName
	req.BidderAvatar = bidderAvatar

	tx, err := db.DB.Begin()
	if err != nil {
		logger.Error("Erro ao iniciar transação de lance: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro interno do servidor"})
		return
	}
	defer tx.Rollback()

	// 1. Obter e bloquear o leilão para evitar condições de corrida (Race Conditions)
	var currentBid float64
	var buyNowPrice float64
	var status string
	var endTime time.Time

	err = tx.QueryRow(`
		SELECT current_bid, buy_now_price, status, end_time 
		FROM auctions 
		WHERE id = $1 
		FOR UPDATE
	`, auctionID).Scan(&currentBid, &buyNowPrice, &status, &endTime)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "Leilão não encontrado"})
		return
	} else if err != nil {
		logger.Error("Erro ao buscar leilão para lance: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao buscar dados do leilão"})
		return
	}

	// 2. Validações
	if status != "active" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Este leilão já foi finalizado ou cancelado"})
		return
	}

	if time.Now().After(endTime) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Este leilão já expirou"})
		return
	}

	if req.Amount <= currentBid {
		c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("O valor do lance deve ser maior do que o lance atual de R$ %.2f", currentBid)})
		return
	}

	// 2b. Verificar se o licitante tem saldo suficiente no banco
	var bidderBalance float64
	err = tx.QueryRow("SELECT balance FROM sellers WHERE id = $1 FOR UPDATE", bidderID).Scan(&bidderBalance)
	if err != nil {
		logger.Error("Erro ao verificar saldo do licitante: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao verificar saldo"})
		return
	}

	if bidderBalance < req.Amount {
		c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Saldo insuficiente. Saldo atual: R$ %.2f, valor do lance: R$ %.2f", bidderBalance, req.Amount)})
		return
	}

	// 2c. Reembolsar o licitante anterior (se houver e possuir id registrado)
	var prevBidderID sql.NullString
	var prevAmount float64
	err = tx.QueryRow(`
		SELECT bidder_id, amount 
		FROM bids 
		WHERE auction_id = $1 
		ORDER BY amount DESC 
		LIMIT 1
	`, auctionID).Scan(&prevBidderID, &prevAmount)

	if err != nil && err != sql.ErrNoRows {
		logger.Error("Erro ao buscar lance anterior para reembolso: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao processar reembolso"})
		return
	}

	if err == nil && prevBidderID.Valid && prevBidderID.String != "" {
		// Reembolsa o usuário anterior
		_, err = tx.Exec("UPDATE sellers SET balance = balance + $1 WHERE id = $2", prevAmount, prevBidderID.String)
		if err != nil {
			logger.Error("Erro ao reembolsar lance anterior: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao reverter saldo anterior"})
			return
		}
	}

	// 2d. Debitar o valor do novo lance do saldo do licitante atual
	_, err = tx.Exec("UPDATE sellers SET balance = balance - $1 WHERE id = $2", req.Amount, bidderID)
	if err != nil {
		logger.Error("Erro ao debitar saldo do licitante: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao processar débito do lance"})
		return
	}

	// 3. Registrar lance
	bidID := generateID("bid")
	queryInsertBid := `
		INSERT INTO bids (id, auction_id, bidder_name, bidder_avatar, amount, timestamp, is_proxy, bidder_id) 
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
	`
	_, err = tx.Exec(queryInsertBid, bidID, auctionID, req.BidderName, req.BidderAvatar, req.Amount, time.Now(), req.IsProxy, bidderID)
	if err != nil {
		logger.Error("Erro ao salvar lance: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao registrar lance"})
		return
	}

	// 4. Atualizar valor atual do leilão
	_, err = tx.Exec(`UPDATE auctions SET current_bid = $1 WHERE id = $2`, req.Amount, auctionID)
	if err != nil {
		logger.Error("Erro ao atualizar valor do leilão: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao atualizar leilão"})
		return
	}

	if err := tx.Commit(); err != nil {
		logger.Error("Erro ao commitar lance: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao processar lance"})
		return
	}

	logger.Info("Novo lance de R$ %.2f feito por '%s' no leilão %s!", req.Amount, req.BidderName, auctionID)
	c.JSON(http.StatusOK, gin.H{"message": "Lance realizado com sucesso!", "currentBid": req.Amount})
}

// Buyout executa a compra imediata
func Buyout(c *gin.Context) {
	buyerID, _, _, err := authenticate(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	auctionID := c.Param("id")

	tx, err := db.DB.Begin()
	if err != nil {
		logger.Error("Erro ao iniciar transação de buyout: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro interno do servidor"})
		return
	}
	defer tx.Rollback()

	var buyNowPrice float64
	var status string
	var sellerID string
	err = tx.QueryRow(`SELECT buy_now_price, status, seller_id FROM auctions WHERE id = $1 FOR UPDATE`, auctionID).Scan(&buyNowPrice, &status, &sellerID)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "Leilão não encontrado"})
		return
	} else if err != nil {
		logger.Error("Erro ao consultar leilão para buyout: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao consultar dados"})
		return
	}

	if status != "active" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Este leilão já está finalizado ou indisponível"})
		return
	}

	// 1. Verificar se o comprador tem saldo suficiente
	var buyerBalance float64
	err = tx.QueryRow("SELECT balance FROM sellers WHERE id = $1 FOR UPDATE", buyerID).Scan(&buyerBalance)
	if err != nil {
		logger.Error("Erro ao obter saldo do comprador: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao verificar saldo"})
		return
	}

	if buyerBalance < buyNowPrice {
		c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Saldo insuficiente. Saldo atual: R$ %.2f, preço: R$ %.2f", buyerBalance, buyNowPrice)})
		return
	}

	// 2. Deduzir o valor do saldo do comprador
	_, err = tx.Exec("UPDATE sellers SET balance = balance - $1 WHERE id = $2", buyNowPrice, buyerID)
	if err != nil {
		logger.Error("Erro ao debitar saldo do comprador: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao processar débito"})
		return
	}

	// 3. Adicionar o valor ao saldo do vendedor
	_, err = tx.Exec("UPDATE sellers SET balance = balance + $1 WHERE id = $2", buyNowPrice, sellerID)
	if err != nil {
		logger.Error("Erro ao creditar saldo do vendedor: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao processar crédito"})
		return
	}

	// 4. Atualizar status para completed
	_, err = tx.Exec(`UPDATE auctions SET status = 'completed', current_bid = buy_now_price WHERE id = $1`, auctionID)
	if err != nil {
		logger.Error("Erro ao atualizar leilão para finalizado: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro ao processar compra"})
		return
	}

	if err := tx.Commit(); err != nil {
		logger.Error("Erro ao efetivar transação de buyout: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erro de consistência de dados"})
		return
	}

	logger.Info("Leilão %s foi comprado imediatamente pelo preço de R$ %.2f!", auctionID, buyNowPrice)
	c.JSON(http.StatusOK, gin.H{"message": "Compra imediata efetuada com sucesso!"})
}

// ==========================================
// HELPERS DE BATCH QUERYING (Evitam N+1)
// ==========================================

func fetchStickersForAuctions(auctionIDs []string) (map[string][]models.Sticker, error) {
	result := make(map[string][]models.Sticker)
	if len(auctionIDs) == 0 {
		return result, nil
	}

	// Contruir query IN (apenas para evitar dependências adicionais complexas, fazemos um loop de placeholder simples)
	placeholders := ""
	args := make([]interface{}, len(auctionIDs))
	for i, id := range auctionIDs {
		args[i] = id
		if i > 0 {
			placeholders += ", "
		}
		placeholders += fmt.Sprintf("$%d", i+1)
	}

	query := fmt.Sprintf("SELECT id, auction_id, name, image, price FROM stickers WHERE auction_id IN (%s)", placeholders)
	rows, err := db.DB.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var s models.Sticker
		if err := rows.Scan(&s.ID, &s.AuctionID, &s.Name, &s.Image, &s.Price); err != nil {
			return nil, err
		}
		result[s.AuctionID] = append(result[s.AuctionID], s)
	}
	return result, nil
}

func fetchPriceHistoryForAuctions(auctionIDs []string) (map[string][]models.HistoricalPrice, error) {
	result := make(map[string][]models.HistoricalPrice)
	if len(auctionIDs) == 0 {
		return result, nil
	}

	placeholders := ""
	args := make([]interface{}, len(auctionIDs))
	for i, id := range auctionIDs {
		args[i] = id
		if i > 0 {
			placeholders += ", "
		}
		placeholders += fmt.Sprintf("$%d", i+1)
	}

	query := fmt.Sprintf("SELECT auction_id, date, price FROM price_histories WHERE auction_id IN (%s)", placeholders)
	rows, err := db.DB.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var h models.HistoricalPrice
		if err := rows.Scan(&h.AuctionID, &h.Date, &h.Price); err != nil {
			return nil, err
		}
		result[h.AuctionID] = append(result[h.AuctionID], h)
	}
	return result, nil
}

func fetchBidsForAuctions(auctionIDs []string) (map[string][]models.Bid, error) {
	result := make(map[string][]models.Bid)
	if len(auctionIDs) == 0 {
		return result, nil
	}

	placeholders := ""
	args := make([]interface{}, len(auctionIDs))
	for i, id := range auctionIDs {
		args[i] = id
		if i > 0 {
			placeholders += ", "
		}
		placeholders += fmt.Sprintf("$%d", i+1)
	}

	query := fmt.Sprintf("SELECT id, auction_id, bidder_name, bidder_avatar, amount, timestamp, is_proxy FROM bids WHERE auction_id IN (%s) ORDER BY timestamp ASC", placeholders)
	rows, err := db.DB.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var b models.Bid
		if err := rows.Scan(&b.ID, &b.AuctionID, &b.BidderName, &b.BidderAvatar, &b.Amount, &b.Timestamp, &b.IsProxy); err != nil {
			return nil, err
		}
		result[b.AuctionID] = append(result[b.AuctionID], b)
	}
	return result, nil
}

// getSteamImageURL pesquisa o item no mercado da comunidade Steam e retorna o link direto de CDN da imagem
func getSteamImageURL(itemName string) string {
	escapedName := url.QueryEscape(itemName)
	apiURL := fmt.Sprintf("https://steamcommunity.com/market/search/render/?query=%s&start=0&count=1&norender=1", escapedName)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(ctx, "GET", apiURL, nil)
	if err != nil {
		return ""
	}

	// Define User-Agent realistas para evitar bloqueios/limitações da Steam
	req.Header.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return ""
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return ""
	}

	var searchResult struct {
		Success bool `json:"success"`
		Results []struct {
			AssetDescription struct {
				IconURL string `json:"icon_url"`
			} `json:"asset_description"`
		} `json:"results"`
	}

	if err := json.NewDecoder(resp.Body).Decode(&searchResult); err != nil {
		return ""
	}

	if len(searchResult.Results) > 0 && searchResult.Results[0].AssetDescription.IconURL != "" {
		return fmt.Sprintf("https://community.cloudflare.steamstatic.com/economy/image/%s", searchResult.Results[0].AssetDescription.IconURL)
	}

	return ""
}

// authenticate verifica o token de autenticação no cabeçalho Authorization e retorna os dados do usuário
func authenticate(c *gin.Context) (string, string, string, error) {
	authHeader := c.GetHeader("Authorization")
	if len(authHeader) < 8 || authHeader[:7] != "Bearer " {
		return "", "", "", fmt.Errorf("autenticação necessária: conecte sua conta Steam")
	}

	token := authHeader[7:]
	if token == "mock-token-gaules" {
		userID := "seller-gaules"
		username := "Gaules_Classic"
		avatar := "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80"

		// Garante que o usuário logado possui um registro na tabela de vendedores
		_, err := db.DB.Exec(`
			INSERT INTO sellers (id, username, avatar, trades_completed, rating, reputation_badge)
			VALUES ($1, $2, $3, 42, 4.9, 'Confiável')
			ON CONFLICT (username) DO UPDATE SET avatar = EXCLUDED.avatar
		`, userID, username, avatar)

		if err != nil {
			return "", "", "", fmt.Errorf("falha ao sincronizar perfil do usuário: %v", err)
		}

		return userID, username, avatar, nil
	}

	if strings.HasPrefix(token, "token-") {
		steamID := token[6:]
		userID := "steam-" + steamID

		var username, avatar string
		err := db.DB.QueryRow("SELECT username, avatar FROM sellers WHERE id = $1", userID).Scan(&username, &avatar)
		if err != nil {
			return "", "", "", fmt.Errorf("sessão de usuário expirada ou inválida")
		}

		return userID, username, avatar, nil
	}

	return "", "", "", fmt.Errorf("sessão de usuário inválida ou expirada")
}
