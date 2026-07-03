package models

import "time"

type Seller struct {
	ID              string  `json:"id" db:"id"`
	Username        string  `json:"username" db:"username"`
	Avatar          string  `json:"avatar" db:"avatar"`
	TradesCompleted int     `json:"tradesCompleted" db:"trades_completed"`
	Rating          float64 `json:"rating" db:"rating"`
	ReputationBadge string  `json:"reputationBadge" db:"reputation_badge"`
}

type Sticker struct {
	ID        string  `json:"id,omitempty" db:"id"`
	AuctionID string  `json:"-" db:"auction_id"`
	Name      string  `json:"name" db:"name"`
	Image     string  `json:"image" db:"image"`
	Price     float64 `json:"price" db:"price"`
}

type HistoricalPrice struct {
	ID        string  `json:"-" db:"id"`
	AuctionID string  `json:"-" db:"auction_id"`
	Date      string  `json:"date" db:"date"`
	Price     float64 `json:"price" db:"price"`
}

type CSItem struct {
	ID             string            `json:"id"`
	Name           string            `json:"name"`
	Type           string            `json:"type"` // knife, glove, rifle, pistol, sniper, smg
	Rarity         string            `json:"rarity"` // covert, classified, restricted, mil-spec, extraordinary
	Exterior       string            `json:"exterior"` // FN, MW, FT, WW, BS
	FloatValue     float64           `json:"floatValue"`
	ImageUrl       string            `json:"imageUrl"`
	Stickers       []Sticker         `json:"stickers"`
	PriceHistory   []HistoricalPrice `json:"priceHistory"`
	ValuationTrend float64           `json:"valuationTrend"`
	PaintSeed      *int              `json:"paintSeed,omitempty"`
	PaintIndex     *int              `json:"paintIndex,omitempty"`
}

type Bid struct {
	ID           string    `json:"id" db:"id"`
	AuctionID    string    `json:"-" db:"auction_id"`
	BidderName   string    `json:"bidderName" db:"bidder_name"`
	BidderAvatar string    `json:"bidderAvatar" db:"bidder_avatar"`
	Amount       float64   `json:"amount" db:"amount"`
	Timestamp    time.Time `json:"timestamp" db:"timestamp"`
	IsProxy      bool      `json:"isProxy" db:"is_proxy"`
}

type Auction struct {
	ID                    string    `json:"id" db:"id"`
	Item                  CSItem    `json:"item"`
	Seller                Seller    `json:"seller"`
	StartingPrice         float64   `json:"startingPrice" db:"starting_price"`
	BuyNowPrice           float64   `json:"buyNowPrice" db:"buy_now_price"`
	CurrentBid            float64   `json:"currentBid" db:"current_bid"`
	Bids                  []Bid     `json:"bids"`
	EndTime               time.Time `json:"endTime" db:"end_time"`
	IsFlash               bool      `json:"isFlash" db:"is_flash"`
	FlashDurationMinutes *int      `json:"flashDurationMinutes,omitempty" db:"flash_duration_minutes"`
	IsHighlighted         bool      `json:"isHighlighted" db:"is_highlighted"`
	Status                string    `json:"status" db:"status"` // active, completed, cancelled
	WatchlistCount        int       `json:"watchlistCount" db:"watchlist_count"`
	CreatedAt             time.Time `json:"createdAt" db:"created_at"`
}

type CreateAuctionRequest struct {
	ItemName             string    `json:"itemName" binding:"required"`
	ItemType             string    `json:"itemType" binding:"required"`
	ItemRarity           string    `json:"itemRarity" binding:"required"`
	ItemExterior         string    `json:"itemExterior" binding:"required"`
	ItemFloatValue       float64   `json:"itemFloatValue" binding:"required"`
	ItemImageUrl         string    `json:"itemImageUrl" binding:"required"`
	ItemPaintSeed        *int      `json:"itemPaintSeed"`
	ItemPaintIndex       *int      `json:"itemPaintIndex"`
	StartingPrice        float64   `json:"startingPrice" binding:"required"`
	BuyNowPrice          float64   `json:"buyNowPrice" binding:"required"`
	DurationMinutes      int       `json:"durationMinutes" binding:"required"`
	IsFlash              bool      `json:"isFlash"`
	FlashDurationMinutes *int      `json:"flashDurationMinutes"`
	IsHighlighted        bool      `json:"isHighlighted"`
	Stickers             []Sticker `json:"stickers"`
}

type PlaceBidRequest struct {
	BidderName   string  `json:"bidderName" binding:"required"`
	BidderAvatar string  `json:"bidderAvatar" binding:"required"`
	Amount       float64 `json:"amount" binding:"required"`
	IsProxy      bool    `json:"isProxy"`
}

type SteamInventoryItem struct {
	ID             string    `json:"id"`
	Name           string    `json:"name"`
	Type           string    `json:"type"`
	Rarity         string    `json:"rarity"`
	Exterior       string    `json:"exterior"`
	FloatValue     float64   `json:"floatValue"`
	ImageUrl       string    `json:"imageUrl"`
	SuggestedPrice float64   `json:"suggestedPrice"`
	Stickers       []Sticker `json:"stickers,omitempty"`
}

