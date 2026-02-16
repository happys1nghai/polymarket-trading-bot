# Task: Build Polymarket Trading Bot Core

## Context
Building an autonomous Polymarket trading bot with virtual balance simulation. All dependencies are already installed.

## What to Build

### 1. Data Layer (src/data/)

**MarketFetcher.ts** - Fetch markets from Gamma API
```typescript
- fetchActiveMarkets(limit: number)
- getMarketById(id: string)
- getMarketPrice(tokenId: string) from CLOB API
```

**types.ts** - Core data types
```typescript
interface Market {
  id: string;
  question: string;
  outcomes: string[];
  outcomePrices: string[];
  volume: string;
  volume24hr: number;
  endDate: string;
  clobTokenIds: string[];
}

interface Order {
  id: string;
  marketId: string;
  side: 'BUY' | 'SELL';
  price: number;
  size: number;
  status: 'PENDING' | 'FILLED' | 'CANCELLED';
}

interface Position {
  marketId: string;
  size: number;
  averagePrice: number;
  currentPrice: number;
  pnl: number;
}
```

### 2. Strategy Engine (src/strategies/)

**BaseStrategy.ts** - Abstract strategy class
```typescript
abstract class BaseStrategy {
  abstract analyze(market: Market): Signal | null;
  abstract getName(): string;
}

interface Signal {
  marketId: string;
  side: 'BUY' | 'SELL';
  price: number;
  size: number;
  reason: string;
}
```

**ArbitrageStrategy.ts** - YES + NO should = $1.00
```typescript
class ArbitrageStrategy extends BaseStrategy {
  constructor(threshold: number = 0.01);
  // Signal when YES + NO != 1.00 by more than threshold
}
```

**MomentumStrategy.ts** - Follow price movements
```typescript
class MomentumStrategy extends BaseStrategy {
  constructor(priceChangeThreshold: number = 0.05);
  // Signal on significant price changes
}
```

**MarketMakingStrategy.ts** - Post bid/ask spreads
```typescript
class MarketMakingStrategy extends BaseStrategy {
  constructor(spread: number = 0.02, orderSize: number = 0.5);
  // Generate bid and ask orders around mid-price
}
```

### 3. Risk Manager (src/risk/)

**RiskManager.ts**
```typescript
class RiskManager {
  private balance: number;
  private positions: Map<string, Position>;
  private maxPositionSize: number;
  private maxExposure: number;
  
  validateOrder(order: Order): boolean;
  updatePosition(order: Order): void;
  getAvailableBalance(): number;
  getTotalExposure(): number;
}
```

### 4. Execution Engine (src/execution/)

**VirtualExecutor.ts** - Simulate order execution
```typescript
class VirtualExecutor {
  private orders: Map<string, Order>;
  private positions: Map<string, Position>;
  
  placeOrder(order: Order): string; // returns orderId
  simulateFill(orderId: string, fillPrice: number): void;
  cancelOrder(orderId: string): void;
  getOpenOrders(): Order[];
}
```

### 5. Performance Tracker (src/performance/)

**PerformanceTracker.ts**
```typescript
class PerformanceTracker {
  private trades: Trade[];
  private startingBalance: number;
  
  recordTrade(trade: Trade): void;
  getPnL(): number;
  getWinRate(): number;
  getStrategyStats(): Map<string, StrategyStats>;
  printDashboard(): void;
}
```

### 6. Main Bot (src/)

**Bot.ts** - Main orchestrator
```typescript
class PolymarketBot {
  private marketFetcher: MarketFetcher;
  private strategies: BaseStrategy[];
  private riskManager: RiskManager;
  private executor: VirtualExecutor;
  private tracker: PerformanceTracker;
  
  async start(): Promise<void>;
  async stop(): Promise<void>;
  private async runTradingLoop(): Promise<void>;
}
```

**demo.ts** - Demo entry point
```typescript
// Load config from .env
// Initialize bot with virtual $10 balance
// Run for demo mode
// Print dashboard every 10 seconds
```

## Requirements
- Use TypeScript with strict types
- ES modules (type: "module")
- Error handling for API calls
- Logging for all actions
- Virtual mode only (no real orders)
- Use axios for HTTP requests
- NO external dependencies beyond package.json

## Implementation Notes
- Markets API: https://gamma-api.polymarket.com/markets
- CLOB API: https://clob.polymarket.com
- Focus on clean, maintainable code
- Add comments for complex logic
- Make it extensible for new strategies

## Output
Create all files in src/ with complete implementations. Make it runnable with `npm run demo`.
