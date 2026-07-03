package db

import (
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
	"cs2-lances-backend/internal/logger"
)

var DB *sql.DB

// Connect tenta se conectar ao banco de dados com retentativas
func Connect(dbURL string) (*sql.DB, error) {
	var db *sql.DB
	var err error

	// 5 tentativas com intervalo de 2 segundos para o Postgres subir no docker
	for i := 1; i <= 5; i++ {
		db, err = sql.Open("pgx", dbURL)
		if err == nil {
			err = db.Ping()
			if err == nil {
				DB = db
				logger.Info("Conexão com o banco de dados estabelecida com sucesso!")
				return db, nil
			}
		}

		logger.Warn("Aguardando inicialização do banco de dados (tentativa %d de 5)...", i)
		time.Sleep(2 * time.Second)
	}

	return nil, fmt.Errorf("não foi possível conectar ao banco de dados após 5 tentativas: %w", err)
}

// CheckMigrations verifica se existem migrações pendentes no repositório
// Retorna true se houver migrations pendentes e uma lista das migrations que faltam
func CheckMigrations(db *sql.DB, migrationsDir string) (bool, []string, error) {
	// 1. Verificar se a tabela goose_db_version existe
	var tableExists bool
	queryCheckTable := `
		SELECT EXISTS (
			SELECT FROM information_schema.tables 
			WHERE table_name = 'goose_db_version'
		);
	`
	err := db.QueryRow(queryCheckTable).Scan(&tableExists)
	if err != nil {
		return false, nil, fmt.Errorf("erro ao verificar tabela de controle do goose: %w", err)
	}

	appliedMap := make(map[int64]bool)
	if tableExists {
		// 2. Buscar versões aplicadas no banco de dados
		rows, err := db.Query("SELECT version_id, is_applied FROM goose_db_version")
		if err != nil {
			return false, nil, fmt.Errorf("erro ao buscar versões aplicadas do goose: %w", err)
		}
		defer rows.Close()

		for rows.Next() {
			var version int64
			var isApplied bool
			if err := rows.Scan(&version, &isApplied); err != nil {
				return false, nil, fmt.Errorf("erro ao ler linha de versão: %w", err)
			}
			if isApplied {
				appliedMap[version] = true
			}
		}
	}

	// 3. Ler arquivos de migração locais do repositório
	files, err := os.ReadDir(migrationsDir)
	if err != nil {
		return false, nil, fmt.Errorf("erro ao ler diretório de migrations locais: %w", err)
	}

	// Expressão regular para extrair a versão do início do nome do arquivo (ex: 20260702180000_init_schema.sql)
	versionRegex := regexp.MustCompile(`^(\d+)_`)

	var pendingMigrations []string
	for _, file := range files {
		if file.IsDir() || filepath.Ext(file.Name()) != ".sql" {
			continue
		}

		matches := versionRegex.FindStringSubmatch(file.Name())
		if len(matches) < 2 {
			continue
		}

		versionVal, err := strconv.ParseInt(matches[1], 10, 64)
		if err != nil {
			continue
		}

		// Se a versão local não estiver no banco, ou estiver marcada como não aplicada
		if !appliedMap[versionVal] {
			pendingMigrations = append(pendingMigrations, file.Name())
		}
	}

	return len(pendingMigrations) > 0, pendingMigrations, nil
}
