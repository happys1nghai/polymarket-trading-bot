import { Order, Position, Signal } from '../data/types.js';

/**
 * Risk Manager: Validates trades and manages position limits
 */
export class RiskManager {
  private balance: number;
  private initialBalance: number;
  private positions: Map<string, Position>;
  private maxPositionSize: number;
  private maxExposure: number;

  constructor(initialBalance: number, maxPositionSize: number, maxExposure: number) {
    this.balance = initialBalance;
    this.initialBalance = initialBalance;
    this.positions = new Map();
    this.maxPositionSize = maxPositionSize;
    this.maxExposure = maxExposure;
  }

  /**
   * Validate if an order meets risk criteria
   */
  validateSignal(signal: Signal): boolean {
    const orderValue = signal.price * signal.size;

    // Check if we have enough balance
    if (orderValue > this.balance) {
      console.log(`❌ Rejected: Insufficient balance ($${this.balance.toFixed(2)} < $${orderValue.toFixed(2)})`);
      return false;
    }

    // Check position size limit
    if (orderValue > this.maxPositionSize) {
      console.log(`❌ Rejected: Exceeds position size limit ($${orderValue.toFixed(2)} > $${this.maxPositionSize.toFixed(2)})`);
      return false;
    }

    // Check total exposure
    const currentExposure = this.getTotalExposure();
    if (currentExposure + orderValue > this.maxExposure) {
      console.log(`❌ Rejected: Exceeds max exposure ($${(currentExposure + orderValue).toFixed(2)} > $${this.maxExposure.toFixed(2)})`);
      return false;
    }

    return true;
  }

  /**
   * Update position after order execution
   */
  updatePosition(order: Order, fillPrice: number): void {
    const key = `${order.marketId}-${order.tokenId}`;
    const existing = this.positions.get(key);

    if (order.side === 'BUY') {
      const cost = fillPrice * order.size;
      this.balance -= cost;

      if (existing) {
        const newSize = existing.size + order.size;
        const newAvgPrice = (existing.averagePrice * existing.size + fillPrice * order.size) / newSize;
        existing.size = newSize;
        existing.averagePrice = newAvgPrice;
        existing.invested += cost;
      } else {
        this.positions.set(key, {
          marketId: order.marketId,
          tokenId: order.tokenId,
          side: order.tokenId.endsWith('0') ? 'YES' : 'NO',
          size: order.size,
          averagePrice: fillPrice,
          currentPrice: fillPrice,
          pnl: 0,
          invested: cost,
        });
      }
    } else {
      // SELL
      const proceeds = fillPrice * order.size;
      this.balance += proceeds;

      if (existing) {
        existing.size -= order.size;
        const pnl = (fillPrice - existing.averagePrice) * order.size;
        existing.pnl += pnl;

        if (existing.size <= 0) {
          this.positions.delete(key);
        }
      }
    }
  }

  /**
   * Get total exposure across all positions
   */
  getTotalExposure(): number {
    let exposure = 0;
    for (const position of this.positions.values()) {
      exposure += position.invested;
    }
    return exposure;
  }

  /**
   * Get available balance
   */
  getAvailableBalance(): number {
    return this.balance;
  }

  /**
   * Get current positions
   */
  getPositions(): Position[] {
    return Array.from(this.positions.values());
  }

  /**
   * Get total P&L
   */
  getTotalPnL(): number {
    let pnl = 0;
    for (const position of this.positions.values()) {
      pnl += position.pnl;
      // Add unrealized P&L
      pnl += (position.currentPrice - position.averagePrice) * position.size;
    }
    // Add balance change
    pnl += this.balance - this.initialBalance;
    return pnl;
  }

  /**
   * Update current prices for positions (for unrealized P&L calculation)
   */
  updatePositionPrices(marketId: string, tokenId: string, currentPrice: number): void {
    const key = `${marketId}-${tokenId}`;
    const position = this.positions.get(key);
    if (position) {
      position.currentPrice = currentPrice;
    }
  }
}
