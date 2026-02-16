# Polymarket Trading Bot

Autonomous trading bot for Polymarket with multiple strategies and virtual balance simulation.

## 🚀 Quick Start

### Installation
```bash
npm install
cp .env.example .env
# Edit .env with your configuration
```

### Run Demo Mode
```bash
npm run demo
```

## 📊 Strategies

1. **Market Making** - Post bid/ask spreads to earn from price differences
2. **Arbitrage** - Exploit YES + NO != $1.00 mispricings
3. **Momentum** - Follow significant price movements with volume
4. **Mean Reversion** - Fade extreme price levels

## 🛡️ Risk Management

- Virtual balance: $10 starting capital
- Position limits: $2 per market max
- Total exposure: $8 across all markets max
- Demo mode: No real money at risk

## 📈 Performance Tracking

- Real-time P&L
- Win rate by strategy
- Sharpe ratio
- Trade history
- Best/worst performers

## 🏗️ Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed system design.

## 🧪 Development

```bash
# Run tests
npm test

# Run with debugging
npm run debug

# Build
npm run build
```

## 📝 Configuration

Edit `.env` to customize:
- Virtual balance
- Position limits
- Strategy parameters
- Risk thresholds

## ⚠️ Disclaimer

This bot is for educational purposes and demo mode only. Trading prediction markets involves risk. Always test thoroughly before using real funds.

## 📄 License

MIT
