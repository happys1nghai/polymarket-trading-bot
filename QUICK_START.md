# Polymarket Bot - Quick Start Guide

## ⚡ 5-Minute Setup

```bash
# 1. Navigate to project
cd ~/.openclaw/workspace-product-builder/projects/polymarket-bot

# 2. Install dependencies (if not already done)
npm install

# 3. Configure (optional - defaults work fine)
cp .env.example .env

# 4. Run demo
npm run demo
```

## 📊 Expected Output

```
╔═══════════════════════════════════════════════════════════════════╗
║                   POLYMARKET TRADING BOT - DEMO MODE              ║
╚═══════════════════════════════════════════════════════════════════╝

🚀 Starting Polymarket Trading Bot (DEMO MODE)
💰 Virtual Balance: $10
📊 Strategies: Arbitrage, Momentum, MeanReversion
⚙️  Update Interval: 15s

🔍 Analyzing 5 markets...
📝 Order placed: MeanReversion BUY $0.40 @ $0.046
✅ Order filled: MeanReversion BUY $0.40 @ $0.047

════════════════════════════════════════════════════════════════════
📊 POLYMARKET BOT PERFORMANCE DASHBOARD
════════════════════════════════════════════════════════════════════
⏱️  Runtime: 0.3 minutes
💰 Starting Balance: $10.00
💵 Current Balance: $9.98
📈 Total P&L: -$0.02 (-0.20%)
📊 Total Trades: 1
✅ Win Rate: 0.0%
📦 Open Positions: 1
════════════════════════════════════════════════════════════════════
```

## 🎛️ Quick Configuration

Edit `.env`:

```bash
# Enable/disable strategies
ENABLE_ARBITRAGE=true        # ✅ Recommended
ENABLE_MOMENTUM=true         # ✅ Recommended  
ENABLE_MEAN_REVERSION=true   # ✅ Recommended
ENABLE_MARKET_MAKING=false   # ⚠️  Advanced

# Adjust risk (optional)
VIRTUAL_BALANCE=10           # Starting $
MAX_POSITION_SIZE=2          # Max $ per trade
MAX_EXPOSURE=8               # Max total $
```

## 🛑 Stop the Bot

```bash
# Press Ctrl+C in the terminal
# Bot will show final dashboard and exit gracefully
```

## 📈 Understanding the Dashboard

| Metric | Description |
|--------|-------------|
| Runtime | How long bot has been running |
| Starting Balance | Initial virtual capital |
| Current Balance | Available cash now |
| Total P&L | Profit/Loss (including open positions) |
| Total Trades | Number of completed trades |
| Win Rate | % of profitable trades |
| Open Positions | Active market positions |

## 🎯 What Each Strategy Does

### Arbitrage
- Finds: YES + NO prices that don't sum to $1.00
- Trades: Buy/sell both sides when mispriced
- Best for: Low-risk opportunities

### Momentum
- Finds: Markets with significant price moves
- Trades: Follow the trend direction
- Best for: Trending markets

### Mean Reversion
- Finds: Extreme prices (>0.95 or <0.05)
- Trades: Bet against the extreme
- Best for: Overreacted markets

### Market Making (Disabled)
- Finds: All liquid markets
- Trades: Post bid/ask spreads
- Best for: Earning spreads (needs capital)

## 🔍 Monitoring Tips

1. **Dashboard** - Updates every 10 seconds automatically
2. **Order Activity** - Watch for 📝 (placed) and ✅ (filled) emojis
3. **Strategy Performance** - Check which strategies are winning
4. **Position Count** - Ensure not exceeding limits (risk management)

## ⚠️ Troubleshooting

### No orders placed?
- Strategies might not find opportunities yet
- Wait 15-30 seconds for next market scan
- Check if strategies are enabled in `.env`

### All orders cancelled?
- Normal! 30% of orders don't fill (simulated)
- Mimics real market behavior

### Negative P&L?
- Expected initially - positions need time to play out
- Monitor longer-term performance (5-10 mins)

## 📚 Learn More

- [ARCHITECTURE.md](./ARCHITECTURE.md) - System design
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Detailed setup
- [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Full overview

## 🎉 Success Checklist

- [ ] Bot starts without errors
- [ ] Markets are being analyzed (every 15s)
- [ ] Orders are being placed
- [ ] Some orders are filling
- [ ] Dashboard updates every 10s
- [ ] P&L is being tracked

If all checked ✅ - Bot is working correctly!

## 🚀 Next Steps

1. **Run for 5-10 minutes** - See strategy performance
2. **Adjust configuration** - Enable/disable strategies
3. **Review architecture** - Understand the code
4. **Experiment** - Modify strategy parameters
5. **Extend** - Add your own strategies!

---

**Need help?** Check [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed troubleshooting.
