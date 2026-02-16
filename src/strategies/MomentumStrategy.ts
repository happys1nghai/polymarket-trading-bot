import { BaseStrategy } from './BaseStrategy.js';
import { Market, Signal } from '../data/types.js';

/**
 * Momentum Strategy: Follow significant price movements
 * 
 * Theory: Markets with sudden price changes and volume spikes
 * often continue in that direction (momentum effect)
 */
export class MomentumStrategy extends BaseStrategy {
  private priceChangeThreshold: number;
  private previousPrices: Map<string, { yes: number; no: number; timestamp: number }>;

  constructor(priceChangeThreshold: number = 0.05) {
    super('Momentum');
    this.priceChangeThreshold = priceChangeThreshold;
    this.previousPrices = new Map();
  }

  analyze(market: Market): Signal[] {
    const signals: Signal[] = [];

    if (!market.outcomePrices || market.outcomePrices.length < 2 || !market.clobTokenIds) {
      return signals;
    }

    const yesPrice = parseFloat(market.outcomePrices[0]);
    const noPrice = parseFloat(market.outcomePrices[1]);
    const now = Date.now();

    // Get previous prices
    const previous = this.previousPrices.get(market.id);

    if (!previous) {
      // First time seeing this market, just store the price
      this.previousPrices.set(market.id, { yes: yesPrice, no: noPrice, timestamp: now });
      return signals;
    }

    // Calculate price changes
    const yesPriceChange = (yesPrice - previous.yes) / previous.yes;
    const noPriceChange = (noPrice - previous.no) / previous.no;

    // Update stored prices
    this.previousPrices.set(market.id, { yes: yesPrice, no: noPrice, timestamp: now });

    const orderSize = 0.3; // $0.30 per order

    // YES momentum
    if (yesPriceChange > this.priceChangeThreshold) {
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[0],
          'BUY',
          yesPrice,
          orderSize,
          `Momentum: YES up ${(yesPriceChange * 100).toFixed(1)}%`,
          0.6
        )
      );
    } else if (yesPriceChange < -this.priceChangeThreshold) {
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[0],
          'SELL',
          yesPrice,
          orderSize,
          `Momentum: YES down ${(yesPriceChange * 100).toFixed(1)}%`,
          0.6
        )
      );
    }

    // NO momentum
    if (noPriceChange > this.priceChangeThreshold) {
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[1],
          'BUY',
          noPrice,
          orderSize,
          `Momentum: NO up ${(noPriceChange * 100).toFixed(1)}%`,
          0.6
        )
      );
    } else if (noPriceChange < -this.priceChangeThreshold) {
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[1],
          'SELL',
          noPrice,
          orderSize,
          `Momentum: NO down ${(noPriceChange * 100).toFixed(1)}%`,
          0.6
        )
      );
    }

    return signals;
  }
}
