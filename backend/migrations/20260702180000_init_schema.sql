-- +goose Up
-- SQL in this section is executed when the migration is applied.

CREATE TABLE sellers (
    id VARCHAR(100) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    avatar TEXT NOT NULL,
    trades_completed INT NOT NULL DEFAULT 0,
    rating NUMERIC(3, 2) NOT NULL DEFAULT 0.00,
    reputation_badge VARCHAR(50) NOT NULL
);

CREATE TABLE auctions (
    id VARCHAR(100) PRIMARY KEY,
    seller_id VARCHAR(100) NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    item_name TEXT NOT NULL,
    item_type VARCHAR(50) NOT NULL,
    item_rarity VARCHAR(50) NOT NULL,
    item_exterior VARCHAR(10) NOT NULL,
    item_float_value DOUBLE PRECISION NOT NULL,
    item_image_url TEXT NOT NULL,
    item_valuation_trend DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    item_paint_seed INT,
    item_paint_index INT,
    starting_price NUMERIC(12, 2) NOT NULL,
    buy_now_price NUMERIC(12, 2) NOT NULL,
    current_bid NUMERIC(12, 2) NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    is_flash BOOLEAN NOT NULL DEFAULT FALSE,
    flash_duration_minutes INT,
    is_highlighted BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    watchlist_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stickers (
    id VARCHAR(100) PRIMARY KEY,
    auction_id VARCHAR(100) NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    image TEXT NOT NULL,
    price NUMERIC(12, 2) NOT NULL
);

CREATE TABLE price_histories (
    id VARCHAR(100) PRIMARY KEY,
    auction_id VARCHAR(100) NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
    date VARCHAR(50) NOT NULL,
    price NUMERIC(12, 2) NOT NULL
);

CREATE TABLE bids (
    id VARCHAR(100) PRIMARY KEY,
    auction_id VARCHAR(100) NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
    bidder_name VARCHAR(100) NOT NULL,
    bidder_avatar TEXT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_proxy BOOLEAN NOT NULL DEFAULT FALSE
);

-- +goose Down
-- SQL in this section is executed when the migration is rolled back.

DROP TABLE IF EXISTS bids;
DROP TABLE IF EXISTS price_histories;
DROP TABLE IF EXISTS stickers;
DROP TABLE IF EXISTS auctions;
DROP TABLE IF EXISTS sellers;
