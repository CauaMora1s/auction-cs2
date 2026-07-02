export type ExteriorCondition = 'FN' | 'MW' | 'FT' | 'WW' | 'BS';

export interface Sticker {
  name: string;
  image: string;
  price: number;
}

export interface HistoricalPrice {
  date: string;
  price: number;
}

export interface Seller {
  username: string;
  avatar: string;
  tradesCompleted: number;
  rating: number; // 0 to 5
  reputationBadge: 'Iniciante' | 'Confiável' | 'Soberano' | 'Veterano';
}

export interface CSItem {
  id: string;
  name: string;
  type: 'knife' | 'glove' | 'rifle' | 'pistol' | 'sniper' | 'smg';
  rarity: 'covert' | 'classified' | 'restricted' | 'mil-spec' | 'extraordinary'; // extraordinary for gloves/knives
  exterior: ExteriorCondition;
  floatValue: number;
  imageUrl: string;
  stickers?: Sticker[];
  priceHistory: HistoricalPrice[];
  valuationTrend: number; // percentage change in last 7 days (e.g. +4.5 or -2.1)
  paintSeed?: number;
  paintIndex?: number;
}

export interface Bid {
  id: string;
  bidderName: string;
  bidderAvatar: string;
  amount: number;
  timestamp: string;
  isProxy?: boolean;
}

export interface Auction {
  id: string;
  item: CSItem;
  seller: Seller;
  startingPrice: number;
  buyNowPrice: number;
  currentBid: number;
  bids: Bid[];
  endTime: string; // ISO string
  isFlash: boolean;
  flashDurationMinutes?: number;
  isHighlighted: boolean;
  status: 'active' | 'completed' | 'cancelled';
  watchlistCount: number;
}

export interface SteamInventoryItem {
  id: string;
  name: string;
  type: 'knife' | 'glove' | 'rifle' | 'pistol' | 'sniper' | 'smg';
  rarity: 'covert' | 'classified' | 'restricted' | 'mil-spec' | 'extraordinary';
  exterior: ExteriorCondition;
  floatValue: number;
  imageUrl: string;
  suggestedPrice: number;
  stickers?: Sticker[];
}
