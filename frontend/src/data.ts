import { Auction, SteamInventoryItem, Seller } from './types';

// Real-looking Steam avatars or placeholders
export const mockAvatars = {
  seller1: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
  seller2: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
  seller3: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80',
  seller4: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
  user: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80',
};

export const sellers: Seller[] = [
  {
    username: 'Fallen_Fan_99',
    avatar: mockAvatars.seller1,
    tradesCompleted: 1420,
    rating: 4.9,
    reputationBadge: 'Soberano',
  },
  {
    username: 'GabeFollower_PT',
    avatar: mockAvatars.seller2,
    tradesCompleted: 680,
    rating: 4.8,
    reputationBadge: 'Confiável',
  },
  {
    username: 'SkinTrader_BR',
    avatar: mockAvatars.seller3,
    tradesCompleted: 2310,
    rating: 5.0,
    reputationBadge: 'Soberano',
  },
  {
    username: 'Coldzera_Jr',
    avatar: mockAvatars.seller4,
    tradesCompleted: 154,
    rating: 4.4,
    reputationBadge: 'Veterano',
  }
];

// Helper to generate dates relative to current time
const getDateDaysAgo = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
};

export const initialAuctions: Auction[] = [
  {
    id: 'auc-1',
    item: {
      id: 'skin-1',
      name: '★ Butterfly Knife | Doppler (Sapphire)',
      type: 'knife',
      rarity: 'extraordinary',
      exterior: 'FN',
      floatValue: 0.0072,
      imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z5vA8sq-v73FWhu4v_bThNL9dugq4ba32e3Z-6DxW71vAexjO_DAndo1vC7-lTrO2jg',
      paintSeed: 420,
      paintIndex: 416,
      valuationTrend: 8.4,
      priceHistory: [
        { date: getDateDaysAgo(30), price: 82000 },
        { date: getDateDaysAgo(25), price: 83100 },
        { date: getDateDaysAgo(20), price: 84000 },
        { date: getDateDaysAgo(15), price: 83500 },
        { date: getDateDaysAgo(10), price: 85200 },
        { date: getDateDaysAgo(5), price: 87000 },
        { date: getDateDaysAgo(0), price: 89000 },
      ]
    },
    seller: sellers[2], // SkinTrader_BR
    startingPrice: 75000,
    buyNowPrice: 94000,
    currentBid: 89000,
    bids: [
      { id: 'b-1-1', bidderName: 'Gaules_Sub', bidderAvatar: mockAvatars.seller1, amount: 77000, timestamp: '2026-06-30T10:00:00Z' },
      { id: 'b-1-2', bidderName: 'Imperial_Tr', bidderAvatar: mockAvatars.seller2, amount: 81000, timestamp: '2026-06-30T11:30:00Z' },
      { id: 'b-1-3', bidderName: 'MIBR_Collector', bidderAvatar: mockAvatars.seller4, amount: 85000, timestamp: '2026-06-30T14:15:00Z', isProxy: true },
      { id: 'b-1-4', bidderName: 'BT0_Enjoyer', bidderAvatar: mockAvatars.seller1, amount: 89000, timestamp: '2026-06-30T15:55:00Z' }
    ],
    // Ends in 4 hours 15 minutes
    endTime: new Date(Date.now() + 4.25 * 60 * 60 * 1000).toISOString(),
    isFlash: false,
    isHighlighted: true,
    status: 'active',
    watchlistCount: 148
  },
  {
    id: 'auc-2',
    item: {
      id: 'skin-2',
      name: 'AWP | Dragon Lore',
      type: 'sniper',
      rarity: 'covert',
      exterior: 'MW',
      floatValue: 0.0814,
      imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z1vAd8vOf3gLhZp_O3IThMZ4dnk3tePq-P0YOrun2pX7p0p37oordii-F64MWhpMW3iLMDXMAg7NFD_',
      paintSeed: 101,
      paintIndex: 344,
      valuationTrend: 3.2,
      stickers: [
        { name: 'Natus Vincere | Katowice 2015', image: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_Ns60f0mepX7-UorOj3orHAndv3ALgqx_InXNfNMAg6g36y3V', price: 1200 },
        { name: 's1mple (Gold) | Boston 2018', image: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NuS6mXpGfIuf_orOn3orHAndv3ALgqxCHInX7eMMAg6s96O_y', price: 2500 }
      ],
      priceHistory: [
        { date: getDateDaysAgo(30), price: 61000 },
        { date: getDateDaysAgo(25), price: 61500 },
        { date: getDateDaysAgo(20), price: 62200 },
        { date: getDateDaysAgo(15), price: 62000 },
        { date: getDateDaysAgo(10), price: 62800 },
        { date: getDateDaysAgo(5), price: 63500 },
        { date: getDateDaysAgo(0), price: 64200 },
      ]
    },
    seller: sellers[0], // Fallen_Fan_99
    startingPrice: 58000,
    buyNowPrice: 69000,
    currentBid: 64200,
    bids: [
      { id: 'b-2-1', bidderName: 'Gau_Fan', bidderAvatar: mockAvatars.seller3, amount: 59000, timestamp: '2026-06-29T20:00:00Z' },
      { id: 'b-2-2', bidderName: 'RichBoi_CS', bidderAvatar: mockAvatars.seller1, amount: 62000, timestamp: '2026-06-30T09:00:00Z' },
      { id: 'b-2-3', bidderName: 'SkinsBR_Net', bidderAvatar: mockAvatars.seller2, amount: 64200, timestamp: '2026-06-30T14:40:00Z' }
    ],
    // Ends in 12 hours
    endTime: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    isFlash: false,
    isHighlighted: false,
    status: 'active',
    watchlistCount: 89
  },
  {
    id: 'auc-3',
    item: {
      id: 'skin-3',
      name: 'AK-47 | Case Hardened (Blue Gem)',
      type: 'rifle',
      rarity: 'classified',
      exterior: 'FT',
      floatValue: 0.2241,
      imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z2vAdorP_6gLht_8_3KThMZo9C0pWfULeD0YOrcl2pX7p0p37g6vAexjO_DAndq0ve-re-re',
      paintSeed: 661, // Tier-1 Blue Gem Scar pattern seed!
      paintIndex: 44,
      valuationTrend: 15.6,
      stickers: [
        { name: 'Titan (Holo) | Katowice 2014', image: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnSxpXvqf-3orOj3orHAndv3ALgqxSfInXNfNMAg6v38ZIn', price: 65000 }
      ],
      priceHistory: [
        { date: getDateDaysAgo(30), price: 98000 },
        { date: getDateDaysAgo(25), price: 102000 },
        { date: getDateDaysAgo(20), price: 104000 },
        { date: getDateDaysAgo(15), price: 107000 },
        { date: getDateDaysAgo(10), price: 112000 },
        { date: getDateDaysAgo(5), price: 115000 },
        { date: getDateDaysAgo(0), price: 121000 },
      ]
    },
    seller: sellers[1], // GabeFollower_PT
    startingPrice: 90000,
    buyNowPrice: 135000,
    currentBid: 121000,
    bids: [
      { id: 'b-3-1', bidderName: 'CrownCollector', bidderAvatar: mockAvatars.seller3, amount: 95000, timestamp: '2026-06-30T04:00:00Z' },
      { id: 'b-3-2', bidderName: 'ChinaWhale', bidderAvatar: mockAvatars.seller4, amount: 110000, timestamp: '2026-06-30T10:20:00Z', isProxy: true },
      { id: 'b-3-3', bidderName: 'TitanLover', bidderAvatar: mockAvatars.seller1, amount: 121000, timestamp: '2026-06-30T15:30:00Z' }
    ],
    // Flash Auction: Ends in 8 minutes and 40 seconds
    endTime: new Date(Date.now() + 8.66 * 60 * 1000).toISOString(),
    isFlash: true,
    flashDurationMinutes: 10,
    isHighlighted: true,
    status: 'active',
    watchlistCount: 342
  },
  {
    id: 'auc-4',
    item: {
      id: 'skin-4',
      name: 'Sport Gloves | Pandora\'s Box',
      type: 'glove',
      rarity: 'extraordinary',
      exterior: 'MW',
      floatValue: 0.1195,
      imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z6vAdorLfT_FWhu-PnbThNL_NnsxoX_qOzxMepX48UorOj3orHAndv3ALgqxS_InWnMcAg6u26y9',
      valuationTrend: -1.8,
      priceHistory: [
        { date: getDateDaysAgo(30), price: 41000 },
        { date: getDateDaysAgo(25), price: 40500 },
        { date: getDateDaysAgo(20), price: 39900 },
        { date: getDateDaysAgo(15), price: 39500 },
        { date: getDateDaysAgo(10), price: 38800 },
        { date: getDateDaysAgo(5), price: 39200 },
        { date: getDateDaysAgo(0), price: 38500 },
      ]
    },
    seller: sellers[3], // Coldzera_Jr
    startingPrice: 32000,
    buyNowPrice: 42000,
    currentBid: 38500,
    bids: [
      { id: 'b-4-1', bidderName: 'Taco_Classic', bidderAvatar: mockAvatars.seller1, amount: 33000, timestamp: '2026-06-30T02:00:00Z' },
      { id: 'b-4-2', bidderName: 'PurpleTheme', bidderAvatar: mockAvatars.seller3, amount: 36000, timestamp: '2026-06-30T11:00:00Z' },
      { id: 'b-4-3', bidderName: 'MajorBids', bidderAvatar: mockAvatars.seller2, amount: 38500, timestamp: '2026-06-30T15:10:00Z' }
    ],
    // Ends in 1 day 5 hours
    endTime: new Date(Date.now() + 29 * 60 * 60 * 1000).toISOString(),
    isFlash: false,
    isHighlighted: false,
    status: 'active',
    watchlistCount: 52
  },
  {
    id: 'auc-5',
    item: {
      id: 'skin-5',
      name: 'M4A1-S | Printstream',
      type: 'rifle',
      rarity: 'covert',
      exterior: 'FN',
      floatValue: 0.0154,
      imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z4vAdguOf-gLhZp7_3KThMZ4N_j2o6fUu-Cwj0X5p1ii-G4O2i_',
      valuationTrend: 5.1,
      stickers: [
        { name: 'G2 Esports | Stockholm 2021', image: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnS7pOnf-eorOj3orHAndv3ALgqxSfInXNfNMAg6v3uWInO_3', price: 45 },
        { name: 'G2 Esports | Stockholm 2021', image: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnS7pOnf-eorOj3orHAndv3ALgqxSfInXNfNMAg6v3uWInO_3', price: 45 },
        { name: 'G2 Esports | Stockholm 2021', image: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnS7pOnf-eorOj3orHAndv3ALgqxSfInXNfNMAg6v3uWInO_3', price: 45 }
      ],
      priceHistory: [
        { date: getDateDaysAgo(30), price: 1800 },
        { date: getDateDaysAgo(25), price: 1850 },
        { date: getDateDaysAgo(20), price: 1910 },
        { date: getDateDaysAgo(15), price: 1890 },
        { date: getDateDaysAgo(10), price: 1950 },
        { date: getDateDaysAgo(5), price: 2010 },
        { date: getDateDaysAgo(0), price: 2100 },
      ]
    },
    seller: sellers[1], // GabeFollower_PT
    startingPrice: 1500,
    buyNowPrice: 2400,
    currentBid: 2100,
    bids: [
      { id: 'b-5-1', bidderName: 'NiKo_Fan', bidderAvatar: mockAvatars.seller2, amount: 1600, timestamp: '2026-06-30T07:00:00Z' },
      { id: 'b-5-2', bidderName: 'm0NESY_God', bidderAvatar: mockAvatars.seller4, amount: 1900, timestamp: '2026-06-30T12:00:00Z', isProxy: true },
      { id: 'b-5-3', bidderName: 'Vovô_Skins', bidderAvatar: mockAvatars.seller3, amount: 2100, timestamp: '2026-06-30T15:45:00Z' }
    ],
    // Flash Auction: Ends in 4 minutes and 15 seconds
    endTime: new Date(Date.now() + 4.25 * 60 * 1000).toISOString(),
    isFlash: true,
    flashDurationMinutes: 5,
    isHighlighted: false,
    status: 'active',
    watchlistCount: 110
  },
  {
    id: 'auc-6',
    item: {
      id: 'skin-6',
      name: '★ Karambit | Fade',
      type: 'knife',
      rarity: 'extraordinary',
      exterior: 'FN',
      floatValue: 0.0321,
      imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z5vA8sq-v73FWhu4v_bThNL9dugq4baxW-xZub0Xun-3ALh_FToqLTrO2jg',
      paintSeed: 88, // 99% Fade
      paintIndex: 38,
      valuationTrend: 4.8,
      priceHistory: [
        { date: getDateDaysAgo(30), price: 19500 },
        { date: getDateDaysAgo(25), price: 19800 },
        { date: getDateDaysAgo(20), price: 20100 },
        { date: getDateDaysAgo(15), price: 19950 },
        { date: getDateDaysAgo(10), price: 20400 },
        { date: getDateDaysAgo(5), price: 20900 },
        { date: getDateDaysAgo(0), price: 21500 },
      ]
    },
    seller: sellers[0], // Fallen_Fan_99
    startingPrice: 18000,
    buyNowPrice: 23500,
    currentBid: 21500,
    bids: [
      { id: 'b-6-1', bidderName: 'S1mple_CS2', bidderAvatar: mockAvatars.seller4, amount: 18500, timestamp: '2026-06-30T05:00:00Z' },
      { id: 'b-6-2', bidderName: 'Donk_Lover', bidderAvatar: mockAvatars.seller2, amount: 20000, timestamp: '2026-06-30T10:00:00Z' },
      { id: 'b-6-3', bidderName: 'ZYWOO_Goat', bidderAvatar: mockAvatars.seller3, amount: 21500, timestamp: '2026-06-30T14:50:00Z' }
    ],
    // Ends in 16 hours
    endTime: new Date(Date.now() + 16 * 60 * 60 * 1000).toISOString(),
    isFlash: false,
    isHighlighted: false,
    status: 'active',
    watchlistCount: 74
  }
];

export const steamInventory: SteamInventoryItem[] = [
  {
    id: 'inv-1',
    name: 'M4A4 | Howl',
    type: 'rifle',
    rarity: 'covert',
    exterior: 'FN',
    floatValue: 0.0352,
    imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z0vAdor-v_3AWh09P3KThMZ9Azg4be2p2mMr--Nzj0X5p1j_DAnd6v3ALgqxFrPmrnI6Yg',
    suggestedPrice: 48500,
    stickers: [
      { name: 'Howling Dawn', image: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnSxpXvqf_3orOj3orHAndv3ALgqxSfInXNfNMAg6v3t6In7_3', price: 9500 }
    ]
  },
  {
    id: 'inv-2',
    name: 'Desert Eagle | Printstream',
    type: 'pistol',
    rarity: 'covert',
    exterior: 'MW',
    floatValue: 0.0825,
    imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z4vAdorLfT_FWhu5_PbThNL5dihoWv_qOzxMepX58UordH3pLdAndq0ve-re-re',
    suggestedPrice: 550,
    stickers: [
      { name: 'Furia | Antwerp 2022', image: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z09P9FWhu4v_bThNL_NnS4pOnfeWorOj3orHAndv3ALgqxCHInXNfNMAg6g36yIn7_3', price: 15 }
    ]
  },
  {
    id: 'inv-3',
    name: 'AK-47 | Asiimov',
    type: 'rifle',
    rarity: 'covert',
    exterior: 'FT',
    floatValue: 0.2145,
    imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z2vAdorLfP_FWhu7vDbThMZ9gzh0teX7oOpX62pXu2GvC-g',
    suggestedPrice: 280
  },
  {
    id: 'inv-4',
    name: '★ Sport Gloves | Amphibious',
    type: 'glove',
    rarity: 'extraordinary',
    exterior: 'FT',
    floatValue: 0.1844,
    imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z6vAdorLfT_FWhu-PnbThNL_NnsxoX_qOzxMepX48UorOj3orHAndv3ALgqxS_InWnMcAg6u26y9', // Using standard glove model fallback
    suggestedPrice: 8200
  },
  {
    id: 'inv-5',
    name: 'Glock-18 | Fade',
    type: 'pistol',
    rarity: 'restricted',
    exterior: 'FN',
    floatValue: 0.0092,
    imageUrl: 'https://steamcommunity-a.akamaihd.net/economy/image/-9a81dlWLwJ2UUGcVs_pk3sBtR_E_S_I_WdFqy0tH5Y5ldQNDruNGU5ndPEsIwdDKZODR0gtd-qXf9V31VDFbO_ex_eG65z5vA8sq-v73FWhu4v_bThNL9dugq4baxW-xZub0Xun-3ALh_FToqLTrO2jg', // Using standard skin model fallback
    suggestedPrice: 11000
  }
];

export const platformStats = {
  totalListings: 4329,
  activeBidders: 18924,
  volume24h: 312540, // in R$
};
