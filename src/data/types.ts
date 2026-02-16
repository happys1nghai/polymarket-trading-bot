// Core data types for Polymarket bot

export interface Market {
  id: string;
  question: string;
  outcomes: string[];
  outcomePrices: string[];
  volume: string;
  volume24hr: number;
  endDate: string;
  clobTokenIds?: string[];
  active?: boolean;
  closed?: boolean;
}

export interface Order {
  id: string;
  marketId: string;
  tokenId: string;
  side: 'BUY' | 'SELL';
  price: number;
  size: number;
  status: 'PENDING' | 'FILLED' | 'CANCELLED';
  createdAt: number;
  filledAt?: number;
  strategy: string;
}

export interface Position {
  marketId: string;
  tokenId: string;
  side: 'YES' | 'NO';
  size: number;
  averagePrice: number;
  currentPrice: number;
  pnl: number;
  invested: number;
}

export interface Trade {
  id: string;
  marketId: string;
  strategy: string;
  side: 'BUY' | 'SELL';
  entryPrice: number;
  exitPrice?: number;
  size: number;
  pnl: number;
  timestamp: number;
  reason: string;
}

export interface Signal {
  marketId: string;
  tokenId: string;
  side: 'BUY' | 'SELL';
  price: number;
  size: number;
  reason: string;
  strategy: string;
  confidence: number; // 0-1
}

export interface StrategyStats {
  name: string;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  totalPnL: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
}

export interface BotConfig {
  virtualBalance: number;
  maxPositionSize: number;
  maxExposure: number;
  strategies: {
    marketMaking: {
      enabled: boolean;
      spread: number;
      orderSize: number;
    };
    arbitrage: {
      enabled: boolean;
      threshold: number;
    };
    momentum: {
      enabled: boolean;
      priceChangeThreshold: number;
      volumeMultiplier: number;
    };
    meanReversion: {
      enabled: boolean;
      extremeLevel: number;
    };
  };
  updateIntervalMs: number;
  maxMarketsToTrade: number;
}
