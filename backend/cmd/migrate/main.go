package main

import (
	"database/sql"
	"flag"
	"fmt"
	"log"
	"os"

	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/pressly/goose/v3"
)

const (
	defaultDBURL = "postgres://postgres:password123@localhost:5432/cs2_auctions?sslmode=disable"
)

func main() {
	flag.Usage = func() {
		fmt.Println("Uso: go run cmd/migrate/main.go [comando]")
		fmt.Println("Comandos disponíveis:")
		fmt.Println("  up      - Aplica todas as migrations pendentes")
		fmt.Println("  down    - Reverte a última migration")
		fmt.Println("  status  - Exibe o status de todas as migrations")
		fmt.Println("  version - Exibe a versão atual do esquema do banco")
	}

	flag.Parse()
	args := flag.Args()

	if len(args) < 1 {
		flag.Usage()
		os.Exit(1)
	}

	command := args[0]

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = defaultDBURL
	}

	db, err := sql.Open("pgx", dbURL)
	if err != nil {
		log.Fatalf("Falha ao abrir conexão com o banco de dados: %v", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatalf("Falha ao se conectar com o banco de dados (Ping): %v", err)
	}

	// Define o diretório onde estão localizadas as migrations
	migrationsDir := "migrations"

	fmt.Printf(">> Executando comando '%s' nas migrations do diretório '%s'...\n", command, migrationsDir)

	err = goose.Run(command, db, migrationsDir)
	if err != nil {
		log.Fatalf("Erro ao rodar goose: %v", err)
	}

	fmt.Println(">> Comando executado com sucesso!")
}
