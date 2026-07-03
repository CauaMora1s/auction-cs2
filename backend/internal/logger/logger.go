package logger

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

// ANSI color codes
const (
	colorReset  = "\033[0m"
	colorRed    = "\033[31m"
	colorGreen  = "\033[32m"
	colorYellow = "\033[33m"
	colorBlue   = "\033[34m"
	colorPurple = "\033[35m"
	colorCyan   = "\033[36m"
	colorWhite  = "\033[37m"
)

type LogLevel string

const (
	LevelInfo  LogLevel = "INFO"
	LevelWarn  LogLevel = "WARN"
	LevelError LogLevel = "ERROR"
)

type LogEntry struct {
	Timestamp time.Time
	Level     LogLevel
	Message   string
}

type LokiStream struct {
	Stream map[string]string `json:"stream"`
	Values [][]string        `json:"values"`
}

type LokiPushRequest struct {
	Streams []LokiStream `json:"streams"`
}

var (
	lokiURL     string
	appName     string
	environment string
	logChan     chan LogEntry
	wg          sync.WaitGroup
	client      = &http.Client{Timeout: 3 * time.Second}
)

func Init(url, app, env string) {
	lokiURL = url
	appName = app
	environment = env
	logChan = make(chan LogEntry, 1000)

	if lokiURL != "" {
		go lokiWorker()
	}
}

func Close() {
	if logChan != nil {
		close(logChan)
	}
	wg.Wait()
}

func lokiWorker() {
	for entry := range logChan {
		sendToLoki(entry)
	}
}

func sendToLoki(entry LogEntry) {
	nanoStr := strconv.FormatInt(entry.Timestamp.UnixNano(), 10)
	
	payload := LokiPushRequest{
		Streams: []LokiStream{
			{
				Stream: map[string]string{
					"app":   appName,
					"env":   environment,
					"level": string(entry.Level),
				},
				Values: [][]string{
					{nanoStr, entry.Message},
				},
			},
		},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		return
	}

	req, err := http.NewRequest("POST", fmt.Sprintf("%s/loki/api/v1/push", lokiURL), bytes.NewBuffer(body))
	if err != nil {
		return
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := client.Do(req)
	if err != nil {
		// Silently drop errors to not block/crash application
		return
	}
	resp.Body.Close()
}

func pushLog(level LogLevel, msg string) {
	entry := LogEntry{
		Timestamp: time.Now(),
		Level:     level,
		Message:   msg,
	}

	// Non-blocking channel send
	if logChan != nil {
		select {
		case logChan <- entry:
		default:
			// Channel full, drop loki push
		}
	}
}

func Info(format string, v ...interface{}) {
	msg := fmt.Sprintf(format, v...)
	timeStr := time.Now().Format("2006-01-02 15:04:05")
	fmt.Printf("%s[%s]%s %s[INFO]%s %s\n", colorWhite, timeStr, colorReset, colorGreen, colorReset, msg)
	pushLog(LevelInfo, msg)
}

func Warn(format string, v ...interface{}) {
	msg := fmt.Sprintf(format, v...)
	timeStr := time.Now().Format("2006-01-02 15:04:05")
	fmt.Printf("%s[%s]%s %s[WARN]%s %s\n", colorWhite, timeStr, colorReset, colorYellow, colorReset, msg)
	pushLog(LevelWarn, msg)
}

func Error(format string, v ...interface{}) {
	msg := fmt.Sprintf(format, v...)
	timeStr := time.Now().Format("2006-01-02 15:04:05")
	fmt.Printf("%s[%s]%s %s[ERROR]%s %s\n", colorWhite, timeStr, colorReset, colorRed, colorReset, msg)
	pushLog(LevelError, msg)
}

func GinMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.Request.URL.Path
		raw := c.Request.URL.RawQuery

		c.Next()

		timeStamp := time.Now()
		latency := timeStamp.Sub(start)
		clientIP := c.ClientIP()
		method := c.Request.Method
		statusCode := c.Writer.Status()
		errorMessage := c.Errors.ByType(gin.ErrorTypePrivate).String()

		if raw != "" {
			path = path + "?" + raw
		}

		// Color status codes
		var statusColor string
		switch {
		case statusCode >= 200 && statusCode < 300:
			statusColor = colorGreen
		case statusCode >= 300 && statusCode < 400:
			statusColor = colorCyan
		case statusCode >= 400 && statusCode < 500:
			statusColor = colorYellow
		default:
			statusColor = colorRed
		}

		// Color HTTP methods
		var methodColor string
		switch method {
		case "GET":
			methodColor = colorBlue
		case "POST":
			methodColor = colorGreen
		case "PUT":
			methodColor = colorYellow
		case "DELETE":
			methodColor = colorRed
		default:
			methodColor = colorPurple
		}

		logMsg := fmt.Sprintf("%s %3d %s| %13v | %15s |%s %-7s %s %s",
			statusColor, statusCode, colorReset,
			latency,
			clientIP,
			methodColor, method, colorReset,
			path,
		)

		if errorMessage != "" {
			logMsg = logMsg + " | Error: " + errorMessage
		}

		// Print to console
		timeStr := timeStamp.Format("2006-01-02 15:04:05")
		fmt.Printf("%s[%s]%s %s\n", colorWhite, timeStr, colorReset, logMsg)

		// Push to Loki
		var level LogLevel = LevelInfo
		if statusCode >= 400 && statusCode < 500 {
			level = LevelWarn
		} else if statusCode >= 500 {
			level = LevelError
		}

		// Clean up escape characters for Loki logs
		cleanMsg := fmt.Sprintf("[%s] %d | %v | %s | %s %s %s", method, statusCode, latency, clientIP, method, path, errorMessage)
		pushLog(level, cleanMsg)
	}
}
