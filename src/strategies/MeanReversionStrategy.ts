import { BaseStrategy } from './BaseStrategy.js';
import { Market, Signal } from '../data/types.js';

/**
 * Mean Reversion Strategy: Fade extreme price levels
 * 
 * Theory: When prices reach extremes (>0.95 or <0.05),
 * they often revert back toward the mean
 */
export class MeanReversionStrategy extends BaseStrategy {
  private extremeLevel: number;

  constructor(extremeLevel: number = 0.95) {
    super('MeanReversion');
    this.extremeLevel = extremeLevel;
  }

  analyze(market: Market): Signal[] {
    const signals: Signal[] = [];

    if (!market.outcomePrices || market.outcomePrices.length < 2 || !market.clobTokenIds) {
      return signals;
    }

    const yesPrice = parseFloat(market.outcomePrices[0]);
    const noPrice = parseFloat(market.outcomePrices[1]);

    const orderSize = 0.4; // $0.40 per order
    const oppositeExtreme = 1.0 - this.extremeLevel;

    // YES at extreme high - bet NO (fade)
    if (yesPrice >= this.extremeLevel) {
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[1],
          'BUY',
          noPrice,
          orderSize,
          `MeanReversion: YES extreme high at ${yesPrice.toFixed(3)}, buying NO`,
          0.5
        )
      );
    }

    // YES at extreme low - buy YES
    if (yesPrice <= oppositeExtreme) {
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[0],
          'BUY',
          yesPrice,
          orderSize,
          `MeanReversion: YES extreme low at ${yesPrice.toFixed(3)}, buying YES`,
          0.5
        )
      );
    }

    // NO at extreme high - fade by buying YES
    if (noPrice >= this.extremeLevel) {
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[0],
          'BUY',
          yesPrice,
          orderSize,
          `MeanReversion: NO extreme high at ${noPrice.toFixed(3)}, buying YES`,
          0.5
        )
      );
    }

    // NO at extreme low - buy NO
    if (noPrice <= oppositeExtreme) {
      signals.push(
        this.createSignal(
          market.id,
          market.clobTokenIds[1],
          'BUY',
          noPrice,
          orderSize,
          `MeanReversion: NO extreme low at ${noPrice.toFixed(3)}, buying NO`,
          0.5
        )
      );
    }

    return signals;
  }
}
