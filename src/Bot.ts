import { MarketFetcher } from './data/MarketFetcher.js';
import { BaseStrategy } from './strategies/BaseStrategy.js';
import { ArbitrageStrategy } from './strategies/ArbitrageStrategy.js';
import { MomentumStrategy } from './strategies/MomentumStrategy.js';
import { MeanReversionStrategy } from './strategies/MeanReversionStrategy.js';
import { MarketMakingStrategy } from './strategies/MarketMakingStrategy.js';
import { RiskManager } from './risk/RiskManager.js';
import { VirtualExecutor } from './execution/VirtualExecutor.js';
import { PerformanceTracker } from './performance/PerformanceTracker.js';
import { BotConfig, Market, Signal } from './data/types.js';

/**
 * Main Polymarket Trading Bot
 */
export class PolymarketBot {
  private config: BotConfig;
  private marketFetcher: MarketFetcher;
  private strategies: BaseStrategy[];
  private riskManager: RiskManager;
  private executor: VirtualExecutor;
  private tracker: PerformanceTracker;
  private isRunning: boolean;
  private intervalId?: NodeJS.Timeout;

  constructor(config: BotConfig) {
    this.config = config;
    this.isRunning = false;

    // Initialize components
    this.marketFetcher = new MarketFetcher(
      'https://gamma-api.polymarket.com',
      'https://clob.polymarket.com'
    );

    this.strategies = this.initializeStrategies();
    this.riskManager = new RiskManager(
      config.virtualBalance,
      config.maxPositionSize,
      config.maxExposure
    );
    this.executor = new VirtualExecutor(0.7); // 70% fill probability
    this.tracker = new PerformanceTracker(config.virtualBalance);

    // Set up order fill callback
    this.executor.setOnOrderFilled((order, fillPrice) => {
      this.riskManager.updatePosition(order, fillPrice);
    });
  }

  /**
   * Initialize enabled strategies
   */
  private initializeStrategies(): BaseStrategy[] {
    const strategies: BaseStrategy[] = [];

    if (this.config.strategies.arbitrage.enabled) {
      strategies.push(new ArbitrageStrategy(this.config.strategies.arbitrage.threshold));
    }

    if (this.config.strategies.momentum.enabled) {
      strategies.push(
        new MomentumStrategy(this.config.strategies.momentum.priceChangeThreshold)
      );
    }

    if (this.config.strategies.meanReversion.enabled) {
      strategies.push(
        new MeanReversionStrategy(this.config.strategies.meanReversion.extremeLevel)
      );
    }

    if (this.config.strategies.marketMaking.enabled) {
      strategies.push(
        new MarketMakingStrategy(
          this.config.strategies.marketMaking.spread,
          this.config.strategies.marketMaking.orderSize
        )
      );
    }

    return strategies;
  }

  /**
   * Start the bot
   */
  async start(): Promise<void> {
    console.log('🚀 Starting Polymarket Trading Bot (DEMO MODE)');
    console.log(`💰 Virtual Balance: $${this.config.virtualBalance}`);
    console.log(`📊 Strategies: ${this.strategies.map((s) => s.getName()).join(', ')}`);
    console.log(`⚙️  Update Interval: ${this.config.updateIntervalMs / 1000}s\n`);

    this.isRunning = true;

    // Run initial loop
    await this.runTradingLoop();

    // Set up recurring loop
    this.intervalId = setInterval(() => {
      this.runTradingLoop();
    }, this.config.updateIntervalMs);

    // Print dashboard periodically
    setInterval(() => {
      this.tracker.printDashboard(
        this.riskManager.getAvailableBalance(),
        this.riskManager.getPositions()
      );
    }, 10000); // Every 10 seconds
  }

  /**
   * Stop the bot
   */
  async stop(): Promise<void> {
    console.log('\n⏸️  Stopping bot...');
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
    }

    // Print final dashboard
    this.tracker.printDashboard(
      this.riskManager.getAvailableBalance(),
      this.riskManager.getPositions()
    );

    console.log('✅ Bot stopped successfully');
  }

  /**
   * Main trading loop
   */
  private async runTradingLoop(): Promise<void> {
    try {
      // Fetch active markets
      const markets = await this.marketFetcher.fetchActiveMarkets(
        this.config.maxMarketsToTrade
      );

      if (markets.length === 0) {
        console.log('⚠️  No active markets found');
        return;
      }

      console.log(`\n🔍 Analyzing ${markets.length} markets...`);

      // Analyze each market with all strategies
      for (const market of markets) {
        await this.analyzeMarket(market);
      }
    } catch (error) {
      console.error('❌ Error in trading loop:', error);
    }
  }

  /**
   * Analyze a single market
   */
  private async analyzeMarket(market: Market): Promise<void> {
    const allSignals: Signal[] = [];

    // Run all strategies
    for (const strategy of this.strategies) {
      const signals = strategy.analyze(market);
      allSignals.push(...signals);
    }

    // Sort signals by confidence
    allSignals.sort((a, b) => b.confidence - a.confidence);

    // Execute top signals that pass risk checks
    for (const signal of allSignals) {
      if (this.riskManager.validateSignal(signal)) {
        this.executor.placeOrder(signal);
        
        // Limit orders per market per cycle
        break;
      }
    }
  }
}
