-- +goose Up
-- SQL in this section is executed when the migration is applied.

-- Seed Sellers
INSERT INTO sellers (id, username, avatar, trades_completed, rating, reputation_badge) VALUES
('seller-1', 'Fallen_Fan_99', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80', 1420, 4.9, 'Soberano'),
('seller-2', 'GabeFollower_PT', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', 680, 4.8, 'Confiável'),
('seller-3', 'SkinTrader_BR', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80', 2310, 5.0, 'Soberano'),
('seller-4', 'Coldzera_Jr', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', 154, 4.4, 'Veterano');

-- Seed Auctions
INSERT INTO auctions (id, seller_id, item_name, item_type, item_rarity, item_exterior, item_float_value, item_image_url, item_valuation_trend, item_paint_seed, item_paint_index, starting_price, buy_now_price, current_bid, end_time, is_flash, flash_duration_minutes, is_highlighted, status, watchlist_count) VALUES
(
  'auc-1', 
  'seller-3', 
  '★ Butterfly Knife | Doppler (Sapphire)', 
  'knife', 
  'extraordinary', 
  'FN', 
  0.0072, 
  'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z5vA8sq-v73FWhu4v_bThNL9dugq4ba32e3Z-6DxW71vAexjO_DAndo1vC7-lTrO2jg', 
  8.4, 
  420, 
  416, 
  75000, 
  94000, 
  89000, 
  NOW() + INTERVAL '4 hours 15 minutes', 
  FALSE, 
  NULL, 
  TRUE, 
  'active', 
  148
),
(
  'auc-2', 
  'seller-1', 
  'AWP | Dragon Lore', 
  'sniper', 
  'covert', 
  'MW', 
  0.0814, 
  'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z1vAd8vOf3gLhZp_O3IThMZ4dnk3tePq-P0YOrun2pX7p0p37oordii-F64MWhpMW3iLMDXMAg7NFD_', 
  3.2, 
  101, 
  344, 
  58000, 
  69000, 
  64200, 
  NOW() + INTERVAL '12 hours', 
  FALSE, 
  NULL, 
  FALSE, 
  'active', 
  89
),
(
  'auc-3', 
  'seller-2', 
  'AK-47 | Case Hardened (Blue Gem)', 
  'rifle', 
  'classified', 
  'FT', 
  0.2241, 
  'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z2vAdorP_6gLht_8_3KThMZo9C0pWfULeD0YOrcl2pX7p0p37g6vAexjO_DAndq0ve-re-re', 
  15.6, 
  661, 
  44, 
  90000, 
  135000, 
  121000, 
  NOW() + INTERVAL '8 minutes 40 seconds', 
  TRUE, 
  10, 
  TRUE, 
  'active', 
  342
),
(
  'auc-4', 
  'seller-4', 
  'Sport Gloves | Pandora''s Box', 
  'glove', 
  'extraordinary', 
  'MW', 
  0.1195, 
  'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z6vAdorLfT_FWhu-PnbThNL_NnsxoX_qOzxMepX48UorOj3orHAndv3ALgqxS_InWnMcAg6u26y9', 
  -1.8, 
  NULL, 
  NULL, 
  32000, 
  42000, 
  38500, 
  NOW() + INTERVAL '29 hours', 
  FALSE, 
  NULL, 
  FALSE, 
  'active', 
  52
),
(
  'auc-5', 
  'seller-2', 
  'M4A1-S | Printstream', 
  'rifle', 
  'covert', 
  'FN', 
  0.0154, 
  'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z4vAdguOf-gLhZp7_3KThMZ4N_j2o6fUu-Cwj0X5p1ii-G4O2i_', 
  5.1, 
  NULL, 
  NULL, 
  1500, 
  2400, 
  2100, 
  NOW() + INTERVAL '4 minutes 15 seconds', 
  TRUE, 
  5, 
  FALSE, 
  'active', 
  110
),
(
  'auc-6', 
  'seller-1', 
  '★ Karambit | Fade', 
  'knife', 
  'extraordinary', 
  'FN', 
  0.0321, 
  'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z5vA8sq-v73FWhu4v_bThNL9dugq4baxW-xZub0Xun-3ALh_FToqLTrO2jg', 
  4.8, 
  88, 
  38, 
  18000, 
  23500, 
  21500, 
  NOW() + INTERVAL '16 hours', 
  FALSE, 
  NULL, 
  FALSE, 
  'active', 
  74
);

-- Seed Stickers
INSERT INTO stickers (id, auction_id, name, image, price) VALUES
('stk-2-1', 'auc-2', 'Natus Vincere | Katowice 2015', 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_Ns60f0mepX7-UorOj3orHAndv3ALgqx_InXNfNMAg6g36y3V', 1200),
('stk-2-2', 'auc-2', 's1mple (Gold) | Boston 2018', 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NuS6mXpGfIuf_orOn3orHAndv3ALgqxCHInX7eMMAg6s96O_y', 2500),
('stk-3-1', 'auc-3', 'Titan (Holo) | Katowice 2014', 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnSxpXvqf-3orOj3orHAndv3ALgqxSfInXNfNMAg6v38ZIn', 65000),
('stk-5-1', 'auc-5', 'G2 Esports | Stockholm 2021', 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnS7pOnf-eorOj3orHAndv3ALgqxSfInXNfNMAg6v3uWInO_3', 45),
('stk-5-2', 'auc-5', 'G2 Esports | Stockholm 2021 (2)', 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnS7pOnf-eorOj3orHAndv3ALgqxSfInXNfNMAg6v3uWInO_3', 45),
('stk-5-3', 'auc-5', 'G2 Esports | Stockholm 2021 (3)', 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnS7pOnf-eorOj3orHAndv3ALgqxSfInXNfNMAg6v3uWInO_3', 45);

-- Seed Price Histories
INSERT INTO price_histories (id, auction_id, date, price) VALUES
-- auc-1
('ph-1-1', 'auc-1', to_char(NOW() - INTERVAL '30 days', 'DD/MM'), 82000),
('ph-1-2', 'auc-1', to_char(NOW() - INTERVAL '25 days', 'DD/MM'), 83100),
('ph-1-3', 'auc-1', to_char(NOW() - INTERVAL '20 days', 'DD/MM'), 84000),
('ph-1-4', 'auc-1', to_char(NOW() - INTERVAL '15 days', 'DD/MM'), 83500),
('ph-1-5', 'auc-1', to_char(NOW() - INTERVAL '10 days', 'DD/MM'), 85200),
('ph-1-6', 'auc-1', to_char(NOW() - INTERVAL '5 days', 'DD/MM'), 87000),
('ph-1-7', 'auc-1', to_char(NOW() - INTERVAL '0 days', 'DD/MM'), 89000),
-- auc-2
('ph-2-1', 'auc-2', to_char(NOW() - INTERVAL '30 days', 'DD/MM'), 61000),
('ph-2-2', 'auc-2', to_char(NOW() - INTERVAL '25 days', 'DD/MM'), 61500),
('ph-2-3', 'auc-2', to_char(NOW() - INTERVAL '20 days', 'DD/MM'), 62200),
('ph-2-4', 'auc-2', to_char(NOW() - INTERVAL '15 days', 'DD/MM'), 62000),
('ph-2-5', 'auc-2', to_char(NOW() - INTERVAL '10 days', 'DD/MM'), 62800),
('ph-2-6', 'auc-2', to_char(NOW() - INTERVAL '5 days', 'DD/MM'), 63500),
('ph-2-7', 'auc-2', to_char(NOW() - INTERVAL '0 days', 'DD/MM'), 64200),
-- auc-3
('ph-3-1', 'auc-3', to_char(NOW() - INTERVAL '30 days', 'DD/MM'), 98000),
('ph-3-2', 'auc-3', to_char(NOW() - INTERVAL '25 days', 'DD/MM'), 102000),
('ph-3-3', 'auc-3', to_char(NOW() - INTERVAL '20 days', 'DD/MM'), 104000),
('ph-3-4', 'auc-3', to_char(NOW() - INTERVAL '15 days', 'DD/MM'), 107000),
('ph-3-5', 'auc-3', to_char(NOW() - INTERVAL '10 days', 'DD/MM'), 112000),
('ph-3-6', 'auc-3', to_char(NOW() - INTERVAL '5 days', 'DD/MM'), 115000),
('ph-3-7', 'auc-3', to_char(NOW() - INTERVAL '0 days', 'DD/MM'), 121000),
-- auc-4
('ph-4-1', 'auc-4', to_char(NOW() - INTERVAL '30 days', 'DD/MM'), 41000),
('ph-4-2', 'auc-4', to_char(NOW() - INTERVAL '25 days', 'DD/MM'), 40500),
('ph-4-3', 'auc-4', to_char(NOW() - INTERVAL '20 days', 'DD/MM'), 39900),
('ph-4-4', 'auc-4', to_char(NOW() - INTERVAL '15 days', 'DD/MM'), 39500),
('ph-4-5', 'auc-4', to_char(NOW() - INTERVAL '10 days', 'DD/MM'), 38800),
('ph-4-6', 'auc-4', to_char(NOW() - INTERVAL '5 days', 'DD/MM'), 39200),
('ph-4-7', 'auc-4', to_char(NOW() - INTERVAL '0 days', 'DD/MM'), 38500),
-- auc-5
('ph-5-1', 'auc-5', to_char(NOW() - INTERVAL '30 days', 'DD/MM'), 1800),
('ph-5-2', 'auc-5', to_char(NOW() - INTERVAL '25 days', 'DD/MM'), 1850),
('ph-5-3', 'auc-5', to_char(NOW() - INTERVAL '20 days', 'DD/MM'), 1910),
('ph-5-4', 'auc-5', to_char(NOW() - INTERVAL '15 days', 'DD/MM'), 1890),
('ph-5-5', 'auc-5', to_char(NOW() - INTERVAL '10 days', 'DD/MM'), 1950),
('ph-5-6', 'auc-5', to_char(NOW() - INTERVAL '5 days', 'DD/MM'), 2010),
('ph-5-7', 'auc-5', to_char(NOW() - INTERVAL '0 days', 'DD/MM'), 2100),
-- auc-6
('ph-6-1', 'auc-6', to_char(NOW() - INTERVAL '30 days', 'DD/MM'), 19500),
('ph-6-2', 'auc-6', to_char(NOW() - INTERVAL '25 days', 'DD/MM'), 19800),
('ph-6-3', 'auc-6', to_char(NOW() - INTERVAL '20 days', 'DD/MM'), 20100),
('ph-6-4', 'auc-6', to_char(NOW() - INTERVAL '15 days', 'DD/MM'), 19950),
('ph-6-5', 'auc-6', to_char(NOW() - INTERVAL '10 days', 'DD/MM'), 20400),
('ph-6-6', 'auc-6', to_char(NOW() - INTERVAL '5 days', 'DD/MM'), 20900),
('ph-6-7', 'auc-6', to_char(NOW() - INTERVAL '0 days', 'DD/MM'), 21500);

-- Seed Bids
INSERT INTO bids (id, auction_id, bidder_name, bidder_avatar, amount, timestamp, is_proxy) VALUES
-- auc-1
('b-1-1', 'auc-1', 'Gaules_Sub', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80', 77000, NOW() - INTERVAL '2 days', FALSE),
('b-1-2', 'auc-1', 'Imperial_Tr', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', 81000, NOW() - INTERVAL '1 day 12 hours', FALSE),
('b-1-3', 'auc-1', 'MIBR_Collector', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', 85000, NOW() - INTERVAL '1 day', TRUE),
('b-1-4', 'auc-1', 'BT0_Enjoyer', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80', 89000, NOW() - INTERVAL '4 hours', FALSE),
-- auc-2
('b-2-1', 'auc-2', 'Gau_Fan', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80', 59000, NOW() - INTERVAL '2 days 4 hours', FALSE),
('b-2-2', 'auc-2', 'RichBoi_CS', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80', 62000, NOW() - INTERVAL '1 day 9 hours', FALSE),
('b-2-3', 'auc-2', 'SkinsBR_Net', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', 64200, NOW() - INTERVAL '3 hours', FALSE),
-- auc-3
('b-3-1', 'auc-3', 'CrownCollector', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80', 95000, NOW() - INTERVAL '14 hours', FALSE),
('b-3-2', 'auc-3', 'ChinaWhale', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', 110000, NOW() - INTERVAL '8 hours', TRUE),
('b-3-3', 'auc-3', 'TitanLover', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80', 121000, NOW() - INTERVAL '2 hours', FALSE),
-- auc-4
('b-4-1', 'auc-4', 'Taco_Classic', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80', 33000, NOW() - INTERVAL '1 day 16 hours', FALSE),
('b-4-2', 'auc-4', 'PurpleTheme', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80', 36000, NOW() - INTERVAL '7 hours', FALSE),
('b-4-3', 'auc-4', 'MajorBids', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', 38500, NOW() - INTERVAL '3 hours', FALSE),
-- auc-5
('b-5-1', 'auc-5', 'NiKo_Fan', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', 1600, NOW() - INTERVAL '10 hours', FALSE),
('b-5-2', 'auc-5', 'm0NESY_God', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', 1900, NOW() - INTERVAL '5 hours', TRUE),
('b-5-3', 'auc-5', 'Vovô_Skins', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80', 2100, NOW() - INTERVAL '1 hour', FALSE),
-- auc-6
('b-6-1', 'auc-6', 'S1mple_CS2', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', 18500, NOW() - INTERVAL '12 hours', FALSE),
('b-6-2', 'auc-6', 'Donk_Lover', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', 20000, NOW() - INTERVAL '7 hours', FALSE),
('b-6-3', 'auc-6', 'ZYWOO_Goat', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80', 21500, NOW() - INTERVAL '2 hours', FALSE);

-- +goose Down
-- SQL in this section is executed when the migration is rolled back.

DELETE FROM bids;
DELETE FROM price_histories;
DELETE FROM stickers;
DELETE FROM auctions;
DELETE FROM sellers;
