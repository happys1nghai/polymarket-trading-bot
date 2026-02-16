import { BaseStrategy } from './BaseStrategy.js';
import { Market, Signal } from '../data/types.js';

/**
 * Market Making Strategy: Post bid/ask spreads around mid-price
 * 
 * Theory: Earn the spread by providing liquidity on both sides
 */
export class MarketMakingStrategy extends BaseStrategy {
  private spread: number;
  private orderSize: number;

  constructor(spread: number = 0.02, orderSize: number = 0.3) {
    super('MarketMaking');
    this.spread = spread;
    this.orderSize = orderSize;
  }

  analyze(market: Market): Signal[] {
    const signals: Signal[] = [];

    if (!market.outcomePrices || market.outcomePrices.length < 2 || !market.clobTokenIds) {
      return signals;
    }

    const yesPrice = parseFloat(market.outcomePrices[0]);
    const noPrice = parseFloat(market.outcomePrices[1]);

    // Calculate mid-price
    const yesMid = yesPrice;
    const noMid = noPrice;

    // Post orders with spread around mid-price
    const halfSpread = this.spread / 2;

    // YES market making: bid and ask
    const yesBid = Math.max(0.01, yesMid - halfSpread);
    const yesAsk = Math.min(0.99, yesMid + halfSpread);

    signals.push(
      this.createSignal(
        market.id,
        market.clobTokenIds[0],
        'BUY',
        yesBid,
        this.orderSize,
        `MM: YES bid at ${yesBid.toFixed(3)}`,
        0.7
      )
    );

    signals.push(
      this.createSignal(
        market.id,
        market.clobTokenIds[0],
        'SELL',
        yesAsk,
        this.orderSize,
        `MM: YES ask at ${yesAsk.toFixed(3)}`,
        0.7
      )
    );

    // NO market making: bid and ask
    const noBid = Math.max(0.01, noMid - halfSpread);
    const noAsk = Math.min(0.99, noMid + halfSpread);

    signals.push(
      this.createSignal(
        market.id,
        market.clobTokenIds[1],
        'BUY',
        noBid,
        this.orderSize,
        `MM: NO bid at ${noBid.toFixed(3)}`,
        0.7
      )
    );

    signals.push(
      this.createSignal(
        market.id,
        market.clobTokenIds[1],
        'SELL',
        noAsk,
        this.orderSize,
        `MM: NO ask at ${noAsk.toFixed(3)}`,
        0.7
      )
    );

    return signals;
  }
}
