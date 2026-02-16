import 'dotenv/config';
import { PolymarketBot } from './Bot.js';
import { BotConfig } from './data/types.js';

/**
 * Demo Mode Entry Point
 * 
 * Runs the bot with virtual balance and simulated trading
 */

// Load configuration
const config: BotConfig = {
  virtualBalance: parseFloat(process.env.VIRTUAL_BALANCE || '10'),
  maxPositionSize: parseFloat(process.env.MAX_POSITION_SIZE || '2'),
  maxExposure: parseFloat(process.env.MAX_EXPOSURE || '8'),
  strategies: {
    marketMaking: {
      enabled: process.env.ENABLE_MARKET_MAKING === 'true',
      spread: parseFloat(process.env.MARKET_MAKING_SPREAD || '0.02'),
      orderSize: parseFloat(process.env.MARKET_MAKING_ORDER_SIZE || '0.3'),
    },
    arbitrage: {
      enabled: process.env.ENABLE_ARBITRAGE === 'true',
      threshold: parseFloat(process.env.ARBITRAGE_THRESHOLD || '0.01'),
    },
    momentum: {
      enabled: process.env.ENABLE_MOMENTUM === 'true',
      priceChangeThreshold: parseFloat(process.env.MOMENTUM_PRICE_CHANGE || '0.05'),
      volumeMultiplier: parseFloat(process.env.MOMENTUM_VOLUME_MULTIPLIER || '2'),
    },
    meanReversion: {
      enabled: process.env.ENABLE_MEAN_REVERSION === 'true',
      extremeLevel: parseFloat(process.env.MEAN_REVERSION_EXTREME || '0.95'),
    },
  },
  updateIntervalMs: 15000, // 15 seconds
  maxMarketsToTrade: 5,
};

// Create bot instance
const bot = new PolymarketBot(config);

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\n⚠️  Received SIGINT, shutting down gracefully...');
  await bot.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n\n⚠️  Received SIGTERM, shutting down gracefully...');
  await bot.stop();
  process.exit(0);
});

// Start the bot
async function main() {
  try {
    console.log('╔═══════════════════════════════════════════════════════════════════╗');
    console.log('║                   POLYMARKET TRADING BOT - DEMO MODE              ║');
    console.log('╚═══════════════════════════════════════════════════════════════════╝\n');

    await bot.start();

    // Keep running until interrupted
    await new Promise(() => {});
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

main();
