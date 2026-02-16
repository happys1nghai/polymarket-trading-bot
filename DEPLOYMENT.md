# Deployment Guide - Polymarket Trading Bot

## 🚀 Quick Start (Demo Mode)

### Prerequisites
- Node.js >= 18
- npm or yarn

### Installation

```bash
# Clone/navigate to project
cd polymarket-bot

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Configure (optional - defaults work for demo)
nano .env

# Run demo mode
npm run demo
```

## 📋 Configuration

Edit `.env` to customize bot behavior:

### Balance & Risk
```env
VIRTUAL_BALANCE=10          # Starting virtual balance
MAX_POSITION_SIZE=2         # Max $ per position
MAX_EXPOSURE=8              # Max total $ across all positions
```

### Strategy Toggles
```env
ENABLE_ARBITRAGE=true       # YES+NO price arbitrage
ENABLE_MOMENTUM=true        # Follow price movements
ENABLE_MEAN_REVERSION=true  # Fade extremes
ENABLE_MARKET_MAKING=false  # Provide liquidity (disabled by default)
```

### Strategy Parameters

#### Arbitrage
```env
ARBITRAGE_THRESHOLD=0.01    # 1% deviation from $1.00 sum
```

#### Momentum
```env
MOMENTUM_PRICE_CHANGE=0.05  # 5% price change threshold
MOMENTUM_VOLUME_MULTIPLIER=2
```

#### Mean Reversion
```env
MEAN_REVERSION_EXTREME=0.95  # Trade when >0.95 or <0.05
```

#### Market Making
```env
MARKET_MAKING_SPREAD=0.02   # 2% spread
MARKET_MAKING_ORDER_SIZE=0.3
```

## 🎯 Strategy Details

### 1. Arbitrage Strategy
**Theory:** YES + NO tokens must sum to $1.00  
**Signal:** When sum deviates by >1%  
**Action:** Buy/sell both sides to profit from mispricing

**Example:**
- YES = $0.55, NO = $0.46
- Sum = $1.01 (overpriced)
- Action: Sell both, buy back cheaper later

### 2. Momentum Strategy
**Theory:** Significant price moves often continue  
**Signal:** >5% price change with volume  
**Action:** Follow the trend

**Example:**
- YES price moves from $0.40 → $0.44 (+10%)
- Action: Buy YES, ride momentum

### 3. Mean Reversion Strategy
**Theory:** Extreme prices revert to mean  
**Signal:** Price >0.95 or <0.05  
**Action:** Fade the extreme

**Example:**
- YES = $0.97 (extreme high)
- Action: Buy NO (fade YES)

### 4. Market Making Strategy
**Theory:** Earn spread by providing liquidity  
**Signal:** Always active  
**Action:** Post bid/ask orders around mid-price

**Example:**
- Mid-price = $0.50
- Bid = $0.49, Ask = $0.51
- Earn $0.02 when filled on both sides

## 🛡️ Risk Management

The bot enforces strict risk limits:

1. **Balance Check** - Never exceed available funds
2. **Position Limit** - Max $2 per market (default)
3. **Exposure Limit** - Max $8 total across all markets
4. **Order Validation** - All signals checked before execution

## 📊 Performance Monitoring

Dashboard updates every 10 seconds showing:
- Current balance & P&L
- Win rate & trade count
- Strategy-level performance
- Recent trades

Example output:
```
═══════════════════════════════════════════════════════════════════
📊 POLYMARKET BOT PERFORMANCE DASHBOARD
═══════════════════════════════════════════════════════════════════
⏱️  Runtime: 15.3 minutes
💰 Starting Balance: $10.00
💵 Current Balance: $10.45
📈 Total P&L: +$0.45 (+4.50%)
📊 Total Trades: 12
✅ Win Rate: 58.3%
📦 Open Positions: 2

─────────────────────────────────────────────────────────────────
📋 Strategy Performance:
─────────────────────────────────────────────────────────────────

Arbitrage:
  Trades: 4 | Win Rate: 75.0%
  P&L: +$0.28

Momentum:
  Trades: 5 | Win Rate: 60.0%
  P&L: +$0.15

MeanReversion:
  Trades: 3 | Win Rate: 33.3%
  P&L: +$0.02
```

## 🔧 Advanced Configuration

### Update Frequency
In `src/demo.ts`, modify:
```typescript
updateIntervalMs: 15000, // 15 seconds (default)
```

### Markets to Trade
```typescript
maxMarketsToTrade: 5, // Analyze top 5 markets by volume
```

### Fill Probability
In `src/Bot.ts`:
```typescript
this.executor = new VirtualExecutor(0.7); // 70% fill rate
```

## 🚨 Production Deployment (NOT RECOMMENDED YET)

⚠️ **WARNING:** This bot is for educational/demo purposes only.

Before considering real deployment:
1. **Extensive Testing** - Run in demo mode for weeks
2. **Backtesting** - Validate strategies with historical data
3. **Real API Integration** - Replace virtual executor with CLOB client
4. **Wallet Setup** - Use @polymarket/clob-client with real wallet
5. **Monitoring** - Set up alerts & kill switches
6. **Legal Compliance** - Check Polymarket TOS & local regulations

## 📝 Development

### Build
```bash
npm run build
```

### TypeScript Compilation
```bash
npx tsc --noEmit
```

### Add New Strategy
1. Create `src/strategies/MyStrategy.ts`
2. Extend `BaseStrategy`
3. Implement `analyze(market: Market): Signal[]`
4. Register in `src/Bot.ts` `initializeStrategies()`

## 🐛 Troubleshooting

### Bot not placing orders
- Check strategy toggles in `.env`
- Verify markets have sufficient volume (>$100)
- Ensure risk limits aren't too restrictive

### Orders not filling
- This is normal - 70% fill probability by default
- Adjust in VirtualExecutor constructor

### API errors
- Check internet connection
- Verify Gamma API is accessible: `curl https://gamma-api.polymarket.com/markets`

## 📄 License

MIT - See LICENSE file

## ⚠️ Disclaimer

Educational purposes only. Not financial advice. Trading prediction markets involves risk. Use at your own risk.
