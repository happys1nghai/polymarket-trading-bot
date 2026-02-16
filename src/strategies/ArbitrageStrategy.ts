import { BaseStrategy } from './BaseStrategy.js';
import { Market, Signal } from '../data/types.js';

/**
 * Arbitrage Strategy: Exploit YES + NO price deviations from $1.00
 * 
 * Theory: In a binary market, YES and NO tokens should sum to $1.00
 * If YES + NO > $1.00, sell both and buy back cheaper later
 * If YES + NO < $1.00, buy both and profit when they converge to $1.00
 */
export class ArbitrageStrategy extends BaseStrategy {
  private threshold: number;

  constructor(threshold: number = 0.01) {
    super('Arbitrage');
    this.threshold = threshold;
  }

  analyze(market: Market): Signal[] {
    const signals: Signal[] = [];

    if (!market.outcomePrices || market.outcomePrices.length < 2 || !market.clobTokenIds) {
      return signals;
    }

    const yesPrice = parseFloat(market.outcomePrices[0]);
    const noPrice = parseFloat(market.outcomePrices[1]);
    const sum = yesPrice + noPrice;
    const deviation = Math.abs(sum - 1.0);

    // Only trade if deviation exceeds threshold
    if (deviation < this.threshold) {
      return signals;
    }

    const orderSize = 0.5; // $0.50 per leg

    if (sum > 1.0 + this.threshold) {
      // Overpriced: Sell both YES and NO
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[0],
          'SELL',
          yesPrice,
          orderSize,
          `Arbitrage: Sum=${sum.toFixed(3)} > 1.00, selling YES`,
          0.8
        )
      );
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[1],
          'SELL',
          noPrice,
          orderSize,
          `Arbitrage: Sum=${sum.toFixed(3)} > 1.00, selling NO`,
          0.8
        )
      );
    } else if (sum < 1.0 - this.threshold) {
      // Underpriced: Buy both YES and NO
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[0],
          'BUY',
          yesPrice,
          orderSize,
          `Arbitrage: Sum=${sum.toFixed(3)} < 1.00, buying YES`,
          0.8
        )
      );
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[1],
          'BUY',
          noPrice,
          orderSize,
          `Arbitrage: Sum=${sum.toFixed(3)} < 1.00, buying NO`,
          0.8
        )
      );
    }

    return signals;
  }
}
