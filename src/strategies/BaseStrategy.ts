import { Market, Signal } from '../data/types.js';

/**
 * Base class for all trading strategies
 */
export abstract class BaseStrategy {
  protected name: string;

  constructor(name: string) {
    this.name = name;
  }

  /**
   * Analyze a market and generate trading signals
   */
  abstract analyze(market: Market): Signal[];

  /**
   * Get strategy name
   */
  getName(): string {
    return this.name;
  }

  /**
   * Helper to create a signal
   */
  protected createSignal(
    marketId: string,
    tokenId: string,
    side: 'BUY' | 'SELL',
    price: number,
    size: number,
    reason: string,
    confidence: number = 0.7
  ): Signal {
    return {
      marketId,
      tokenId,
      side,
      price,
      size,
      reason,
      strategy: this.name,
      confidence,
    };
  }
}
