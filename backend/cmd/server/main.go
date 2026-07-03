package main

import (
	"context"
	"errors"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"cs2-lances-backend/internal/db"
	"cs2-lances-backend/internal/handlers"
	"cs2-lances-backend/internal/logger"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	cors "github.com/rs/cors/wrapper/gin"
)

func main() {
	// Carrega as variáveis do arquivo .env se ele existir
	if err := godotenv.Load(); err != nil {
		// Não gera erro fatal pois em ambientes de produção as vars já estão no SO
	}

	// 1. Carregar variáveis de ambiente ou valores padrão
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgres://postgres:password123@localhost:5432/cs2_auctions?sslmode=disable"
	}

	lokiURL := os.Getenv("LOKI_URL")
	if lokiURL == "" {
		lokiURL = "http://localhost:3100"
	}

	env := os.Getenv("ENV")
	if env == "" {
		env = "development"
	}

	// Define o modo do Gin de acordo com o ambiente
	if env == "production" {
		gin.SetMode(gin.ReleaseMode)
	} else {
		gin.SetMode(gin.DebugMode)
	}

	// 2. Inicializar o logger customizado (Console colorido + Loki)
	logger.Init(lokiURL, "cs2-lances-backend", env)
	defer logger.Close()

	logger.Info("Iniciando CS2 Lances Backend...")
	logger.Info("Configurações: Porta=%s | Env=%s | Loki=%s", port, env, lokiURL)

	// 3. Conectar ao Banco de Dados Postgres (com retentativas)
	dbConn, err := db.Connect(dbURL)
	if err != nil {
		logger.Error("Erro fatal de conexão com o banco de dados: %v", err)
		os.Exit(1)
	}
	defer dbConn.Close()

	// 4. Validar se existem migrations pendentes no repositório
	logger.Info("Verificando status das migrations...")
	hasPending, pendingFiles, err := db.CheckMigrations(dbConn, "migrations")
	if err != nil {
		logger.Warn("Não foi possível validar as migrations locais: %v", err)
	} else if hasPending {
		logger.Warn("==================================================================================================")
		logger.Warn("AVISO: Existem migrations locais pendentes no repositório!")
		logger.Warn("Execute 'go run cmd/migrate/main.go up' no terminal para atualizar o banco de dados.")
		logger.Warn("Migrations pendentes: %v", pendingFiles)
		logger.Warn("==================================================================================================")
	} else {
		logger.Info("Banco de dados está em sincronia com todas as migrations locais.")
	}

	// 5. Configurar o Servidor Gin
	r := gin.New()

	// Usar o nosso middleware de logs coloridos
	r.Use(logger.GinMiddleware())
	r.Use(gin.Recovery())

	// Configurar CORS
	r.Use(cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "http://localhost:3000", "*"}, // Permite frontend local
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposedHeaders:   []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           int(12 * time.Hour),
	}))

	// Rota básica de Health Check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":      "UP",
			"timestamp":   time.Now().Format(time.RFC3339),
			"environment": env,
		})
	})

	// Rotas da API
	api := r.Group("/api")
	{
		api.GET("/auctions", handlers.GetAuctions)
		api.GET("/auctions/:id", handlers.GetAuctionByID)
		api.POST("/auctions", handlers.CreateAuction)
		api.POST("/auctions/:id/bids", handlers.PlaceBid)
		api.POST("/auctions/:id/buyout", handlers.Buyout)

		// Autenticação OpenID com a Steam
		api.GET("/auth/steam", handlers.RedirectToSteam)
		api.GET("/auth/steam/callback", handlers.SteamCallback)

		// Rotas do Usuário Conectado (Carteira e Inventário)
		api.GET("/user/profile", handlers.GetUserProfile)
		api.GET("/user/inventory", handlers.GetUserInventory)
		api.POST("/user/balance", handlers.UpdateUserBalance)
	}

	// 6. Inicialização do servidor HTTP com graceful shutdown
	srv := &http.Server{
		Addr:    ":" + port,
		Handler: r,
	}

	go func() {
		logger.Info("Servidor HTTP rodando na porta %s", port)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			logger.Error("Erro ao iniciar servidor HTTP: %v", err)
		}
	}()

	// Aguarda sinal de encerramento do sistema operacional
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	logger.Warn("Desligando servidor HTTP...")

	// Contexto de 5 segundos para desligar o servidor de forma limpa
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		logger.Error("Erro ao desligar o servidor de forma limpa: %v", err)
	}

	logger.Info("Servidor finalizado com sucesso.")
}
