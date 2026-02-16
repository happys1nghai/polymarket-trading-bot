# Polymarket Trading Bot Architecture

## Overview
Autonomous trading bot for Polymarket with virtual balance simulation and multiple strategy support.

## System Components

### 1. Data Layer (`src/data/`)
- **MarketFetcher** - Gets active markets from Gamma API
- **OrderbookMonitor** - Tracks real-time orderbook via WebSocket
- **PriceTracker** - Maintains price history for analysis

### 2. Strategy Engine (`src/strategies/`)

#### Strategy 1: Market Making
- Post bid/ask orders with configurable spread
- Target: Earn spread on both sides
- Risk: Inventory accumulation

#### Strategy 2: Arbitrage
- Monitor: YES_price + NO_price should = $1.00
- Execute: When deviation > threshold (e.g., $1.01 or $0.99)
- Target: Risk-free profit from mispricing

#### Strategy 3: Momentum
- Follow: Large price movements with volume
- Signal: Price change > threshold + volume spike
- Target: Ride trends

#### Strategy 4: Mean Reversion
- Detect: Extreme price levels (>0.95 or <0.05)
- Execute: Fade extremes back to mean
- Target: Profit from overreactions

### 3. Risk Manager (`src/risk/`)
- Virtual balance tracking ($10 starting)
- Position limits per market
- Max total exposure
- Stop-loss logic

### 4. Execution Engine (`src/execution/`)
- Virtual order placement (local simulation)
- Order state tracking
- Fill simulation based on real orderbook
- Performance logging

### 5. Performance Tracker (`src/performance/`)
- Real-time P&L calculation
- Win rate by strategy
- Sharpe ratio
- Best/worst trades
- Market correlation analysis

## Data Flow

```
Gamma API → Markets List
    ↓
WebSocket → Real-time Prices & Orderbook
    ↓
Strategy Engine → Trading Signals
    ↓
Risk Manager → Validate Trade
    ↓
Execution Engine → Virtual Order Placement
    ↓
Performance Tracker → Update Stats
```

## Configuration

```typescript
{
  virtualBalance: 10.0,
  maxPositionSize: 2.0,  // $2 per market
  maxExposure: 8.0,       // $8 total across all markets
  strategies: {
    marketMaking: {
      enabled: true,
      spread: 0.02,        // 2% spread
      size: 0.5            // $0.50 orders
    },
    arbitrage: {
      enabled: true,
      threshold: 0.01      // 1% deviation
    },
    momentum: {
      enabled: true,
      priceChangeThreshold: 0.05,  // 5% move
      volumeMultiplier: 2          // 2x avg volume
    },
    meanReversion: {
      enabled: true,
      extremeLevel: 0.95   // Trade when >0.95 or <0.05
    }
  }
}
```

## Demo Mode Features
- ✅ Virtual balance ($10 starting)
- ✅ Local simulation (fake bets)
- ✅ Real-time price tracking
- ✅ Virtual buy/sell execution
- ✅ Performance dashboard
- ✅ No real money at risk

## Tech Stack
- **Language:** TypeScript
- **Blockchain:** viem (EVM wallet)
- **API Client:** @polymarket/clob-client
- **Data:** Gamma API + WebSocket
- **Testing:** Jest (via superpowers plugin)

## Development Phases

### Phase 1: Research ✅
- Polymarket APIs
- Trading strategies
- Architecture design

### Phase 2: Data Analysis (Next)
- Historical data fetching
- Strategy backtesting
- Validation

### Phase 3: Implementation
- Core components
- Strategy implementations
- Risk management

### Phase 4: Demo Mode
- Virtual trading
- Real-time monitoring
- Performance tracking

## Success Metrics
- Positive P&L over 24h period
- Win rate > 50%
- No position limit violations
- All strategies executed correctly
- Clear performance attribution
