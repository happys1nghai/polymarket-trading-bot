import axios from 'axios';
import { Market } from './types.js';

export class MarketFetcher {
  private gammaApiUrl: string;
  private clobApiUrl: string;

  constructor(gammaApiUrl: string, clobApiUrl: string) {
    this.gammaApiUrl = gammaApiUrl;
    this.clobApiUrl = clobApiUrl;
  }

  /**
   * Fetch active markets from Gamma API
   */
  async fetchActiveMarkets(limit: number = 10): Promise<Market[]> {
    try {
      const response = await axios.get(`${this.gammaApiUrl}/markets`, {
        params: {
          limit,
          active: true,
          closed: false,
        },
      });

      const markets: Market[] = response.data.map((m: any) => ({
        id: m.id,
        question: m.question,
        outcomes: JSON.parse(m.outcomes || '[]'),
        outcomePrices: JSON.parse(m.outcomePrices || '[]'),
        volume: m.volume,
        volume24hr: m.volume24hr || 0,
        endDate: m.endDate,
        clobTokenIds: JSON.parse(m.clobTokenIds || '[]'),
        active: m.active,
        closed: m.closed,
      }));

      // Filter for markets with valid prices and token IDs
      return markets.filter(
        (m) =>
          m.clobTokenIds &&
          m.clobTokenIds.length === 2 &&
          m.outcomePrices.length === 2 &&
          m.volume24hr > 100 // Min $100 volume to ensure liquidity
      );
    } catch (error) {
      console.error('Error fetching markets:', error);
      return [];
    }
  }

  /**
   * Get market by ID
   */
  async getMarketById(id: string): Promise<Market | null> {
    try {
      const response = await axios.get(`${this.gammaApiUrl}/markets/${id}`);
      const m = response.data;

      return {
        id: m.id,
        question: m.question,
        outcomes: JSON.parse(m.outcomes || '[]'),
        outcomePrices: JSON.parse(m.outcomePrices || '[]'),
        volume: m.volume,
        volume24hr: m.volume24hr || 0,
        endDate: m.endDate,
        clobTokenIds: JSON.parse(m.clobTokenIds || '[]'),
        active: m.active,
        closed: m.closed,
      };
    } catch (error) {
      console.error(`Error fetching market ${id}:`, error);
      return null;
    }
  }

  /**
   * Get current market prices (simplified - using Gamma API prices)
   * In a real implementation, would query CLOB orderbook for real-time prices
   */
  async getMarketPrices(market: Market): Promise<{ yesPrice: number; noPrice: number } | null> {
    try {
      if (!market.outcomePrices || market.outcomePrices.length < 2) {
        return null;
      }

      return {
        yesPrice: parseFloat(market.outcomePrices[0]),
        noPrice: parseFloat(market.outcomePrices[1]),
      };
    } catch (error) {
      console.error(`Error getting prices for market ${market.id}:`, error);
      return null;
    }
  }
}
