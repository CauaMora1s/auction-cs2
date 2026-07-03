-- +goose Up
-- SQL in this section is executed when the migration is applied.
ALTER TABLE bids ADD COLUMN bidder_id VARCHAR(100) REFERENCES sellers(id);

-- +goose Down
-- SQL in this section is executed when the migration is rolled back.
ALTER TABLE bids DROP COLUMN bidder_id;
