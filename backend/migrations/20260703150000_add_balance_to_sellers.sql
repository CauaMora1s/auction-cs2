-- +goose Up
-- SQL in this section is executed when the migration is applied.
ALTER TABLE sellers ADD COLUMN balance NUMERIC(12, 2) NOT NULL DEFAULT 0;

-- +goose Down
-- SQL in this section is executed when the migration is rolled back.
ALTER TABLE sellers DROP COLUMN balance;
