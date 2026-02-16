import { Order, Signal, Trade } from '../data/types.js';
import { randomUUID } from 'crypto';

/**
 * Virtual Executor: Simulates order execution without real trades
 */
export class VirtualExecutor {
  private orders: Map<string, Order>;
  private trades: Trade[];
  private fillProbability: number;

  constructor(fillProbability: number = 0.7) {
    this.orders = new Map();
    this.trades = [];
    this.fillProbability = fillProbability;
  }

  /**
   * Place a virtual order
   */
  placeOrder(signal: Signal): Order {
    const order: Order = {
      id: randomUUID(),
      marketId: signal.marketId,
      tokenId: signal.tokenId,
      side: signal.side,
      price: signal.price,
      size: signal.size,
      status: 'PENDING',
      createdAt: Date.now(),
      strategy: signal.strategy,
    };

    this.orders.set(order.id, order);
    console.log(
      `📝 Order placed: ${order.strategy} ${order.side} $${order.size.toFixed(2)} @ $${order.price.toFixed(3)} - ${signal.reason}`
    );

    // Simulate instant fill with some randomness
    setTimeout(() => {
      this.simulateFill(order.id);
    }, Math.random() * 2000 + 500); // 0.5-2.5 seconds

    return order;
  }

  /**
   * Simulate order fill
   */
  private simulateFill(orderId: string): void {
    const order = this.orders.get(orderId);
    if (!order || order.status !== 'PENDING') {
      return;
    }

    // Randomly fill or cancel based on fill probability
    const willFill = Math.random() < this.fillProbability;

    if (willFill) {
      // Simulate slippage: ±0.5% of order price
      const slippage = (Math.random() - 0.5) * 0.01;
      const fillPrice = order.price * (1 + slippage);

      order.status = 'FILLED';
      order.filledAt = Date.now();

      console.log(
        `✅ Order filled: ${order.strategy} ${order.side} $${order.size.toFixed(2)} @ $${fillPrice.toFixed(3)}`
      );

      // Record trade
      const trade: Trade = {
        id: order.id,
        marketId: order.marketId,
        strategy: order.strategy,
        side: order.side,
        entryPrice: fillPrice,
        size: order.size,
        pnl: 0,
        timestamp: Date.now(),
        reason: `Filled at $${fillPrice.toFixed(3)}`,
      };

      this.trades.push(trade);

      // Notify callback
      if (this.onOrderFilled) {
        this.onOrderFilled(order, fillPrice);
      }
    } else {
      order.status = 'CANCELLED';
      console.log(`❌ Order cancelled: ${order.strategy} ${order.side} - No fill`);
    }
  }

  /**
   * Cancel an order
   */
  cancelOrder(orderId: string): void {
    const order = this.orders.get(orderId);
    if (order && order.status === 'PENDING') {
      order.status = 'CANCELLED';
      console.log(`🚫 Order cancelled: ${orderId}`);
    }
  }

  /**
   * Get open orders
   */
  getOpenOrders(): Order[] {
    return Array.from(this.orders.values()).filter((o) => o.status === 'PENDING');
  }

  /**
   * Get filled orders
   */
  getFilledOrders(): Order[] {
    return Array.from(this.orders.values()).filter((o) => o.status === 'FILLED');
  }

  /**
   * Get all trades
   */
  getTrades(): Trade[] {
    return this.trades;
  }

  /**
   * Callback for order fills
   */
  private onOrderFilled?: (order: Order, fillPrice: number) => void;

  /**
   * Set callback for when orders are filled
   */
  setOnOrderFilled(callback: (order: Order, fillPrice: number) => void): void {
    this.onOrderFilled = callback;
  }
}
