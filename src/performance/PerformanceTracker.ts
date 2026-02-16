import { Trade, StrategyStats } from '../data/types.js';

/**
 * Performance Tracker: Track and analyze trading performance
 */
export class PerformanceTracker {
  private trades: Trade[];
  private startingBalance: number;
  private startTime: number;

  constructor(startingBalance: number) {
    this.trades = [];
    this.startingBalance = startingBalance;
    this.startTime = Date.now();
  }

  /**
   * Record a trade
   */
  recordTrade(trade: Trade): void {
    this.trades.push(trade);
  }

  /**
   * Get total P&L
   */
  getPnL(): number {
    return this.trades.reduce((sum, trade) => sum + trade.pnl, 0);
  }

  /**
   * Get win rate
   */
  getWinRate(): number {
    if (this.trades.length === 0) return 0;
    const winningTrades = this.trades.filter((t) => t.pnl > 0).length;
    return winningTrades / this.trades.length;
  }

  /**
   * Get strategy statistics
   */
  getStrategyStats(): Map<string, StrategyStats> {
    const statsMap = new Map<string, StrategyStats>();

    for (const trade of this.trades) {
      let stats = statsMap.get(trade.strategy);
      if (!stats) {
        stats = {
          name: trade.strategy,
          totalTrades: 0,
          winningTrades: 0,
          losingTrades: 0,
          totalPnL: 0,
          winRate: 0,
          avgWin: 0,
          avgLoss: 0,
        };
        statsMap.set(trade.strategy, stats);
      }

      stats.totalTrades++;
      stats.totalPnL += trade.pnl;

      if (trade.pnl > 0) {
        stats.winningTrades++;
      } else if (trade.pnl < 0) {
        stats.losingTrades++;
      }
    }

    // Calculate averages
    for (const stats of statsMap.values()) {
      stats.winRate = stats.totalTrades > 0 ? stats.winningTrades / stats.totalTrades : 0;

      const wins = this.trades.filter((t) => t.strategy === stats.name && t.pnl > 0);
      const losses = this.trades.filter((t) => t.strategy === stats.name && t.pnl < 0);

      stats.avgWin = wins.length > 0 ? wins.reduce((sum, t) => sum + t.pnl, 0) / wins.length : 0;
      stats.avgLoss = losses.length > 0 ? losses.reduce((sum, t) => sum + t.pnl, 0) / losses.length : 0;
    }

    return statsMap;
  }

  /**
   * Print performance dashboard
   */
  printDashboard(currentBalance: number, positions: any[]): void {
    const runtime = ((Date.now() - this.startTime) / 1000 / 60).toFixed(1);
    const pnl = currentBalance - this.startingBalance;
    const pnlPercent = ((pnl / this.startingBalance) * 100).toFixed(2);
    const winRate = (this.getWinRate() * 100).toFixed(1);

    console.log('\n' + '═'.repeat(80));
    console.log('📊 POLYMARKET BOT PERFORMANCE DASHBOARD');
    console.log('═'.repeat(80));
    console.log(`⏱️  Runtime: ${runtime} minutes`);
    console.log(`💰 Starting Balance: $${this.startingBalance.toFixed(2)}`);
    console.log(`💵 Current Balance: $${currentBalance.toFixed(2)}`);
    console.log(
      `📈 Total P&L: ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${pnl >= 0 ? '+' : ''}${pnlPercent}%)`
    );
    console.log(`📊 Total Trades: ${this.trades.length}`);
    console.log(`✅ Win Rate: ${winRate}%`);
    console.log(`📦 Open Positions: ${positions.length}`);

    const strategyStats = this.getStrategyStats();
    if (strategyStats.size > 0) {
      console.log('\n' + '─'.repeat(80));
      console.log('📋 Strategy Performance:');
      console.log('─'.repeat(80));

      for (const stats of strategyStats.values()) {
        console.log(`\n${stats.name}:`);
        console.log(`  Trades: ${stats.totalTrades} | Win Rate: ${(stats.winRate * 100).toFixed(1)}%`);
        console.log(`  P&L: ${stats.totalPnL >= 0 ? '+' : ''}$${stats.totalPnL.toFixed(2)}`);
        if (stats.avgWin > 0) {
          console.log(`  Avg Win: +$${stats.avgWin.toFixed(2)} | Avg Loss: $${stats.avgLoss.toFixed(2)}`);
        }
      }
    }

    // Recent trades
    if (this.trades.length > 0) {
      console.log('\n' + '─'.repeat(80));
      console.log('📜 Recent Trades (last 5):');
      console.log('─'.repeat(80));

      const recentTrades = this.trades.slice(-5).reverse();
      for (const trade of recentTrades) {
        const pnlStr = trade.pnl >= 0 ? `+$${trade.pnl.toFixed(2)}` : `$${trade.pnl.toFixed(2)}`;
        const emoji = trade.pnl >= 0 ? '✅' : '❌';
        console.log(`${emoji} ${trade.strategy} ${trade.side} $${trade.size.toFixed(2)} @ $${trade.entryPrice.toFixed(3)} | P&L: ${pnlStr}`);
      }
    }

    console.log('\n' + '═'.repeat(80) + '\n');
  }

  /**
   * Get recent trades
   */
  getRecentTrades(count: number = 10): Trade[] {
    return this.trades.slice(-count);
  }
}
