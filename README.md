# Market Making Engine

A professional high-frequency trading market making engine built with TypeScript, featuring real-time market data processing, algorithmic trading strategies, and automated order management for the Bybit cryptocurrency exchange.

## 🚀 Features

- **Real-time Market Data**: Live orderbook streaming from Bybit WebSocket API
- **Algorithmic Trading**: Mid-spread strategy implementation with configurable parameters
- **Order Management**: Automated buy/sell order placement and cancellation
- **Messaging System**: NATS-based pub/sub architecture for component communication
- **Risk Management**: Configurable order intervals and position sizing
- **Production Ready**: TypeScript implementation with proper error handling and logging

## 🏗️ Architecture

The system follows a modular event-driven architecture:

## 🏗️ Architecture

The system follows a modular event-driven architecture:

```
                          🌐 BYBIT EXCHANGE
                           (Live Trading)
                                 ▲
                                 │ REST API
                                 │ Orders
                 ┌───────────────┴──────────────┐
                 │                              │
        📡 WebSocket Stream              🎯 ORDER MANAGER
         (Real-time Data)                (Trade Execution)
                 │                              │
                 ▼                              ▲
         ╭─────────────────╮                    │
         │  📊 BYBIT       │                    │
         │    ADAPTER      │                    │
         │                 │                    │
         │  • Orderbook    │                    │
         │  • Price Feed   │                    │
         │  • Data Stream  │                    │
         ╰─────────────────╯                    │
                 │                              │
                 │ Market Data                  │ Trading Signals
                 ▼                              │
         ╭─────────────────╮                    │
         │  📡 NATS        │◄───────────────────┤
         │   MESSAGE BUS   │                    │
         │                 │                    │
         │  • Pub/Sub      │  ┌─────────────────┴─────────────────┐
         │  • Event Stream │  │                                   │
         │  • Decoupling   │  ▼                                   ▲
         ╰─────────────────╯                                      │
                 │                                                │
                 │ Processed Data                                 │
                 ▼                                                │
         ╭─────────────────╮              ╭─────────────────╮     │
         │  🧠 MAIN        │              │  📈 TRADING     │     │
         │    ENGINE       │◄────────────▶│    STRATEGY     │─────┘
         │                 │              │                 │
         │  • Orchestrator │              │  • Mid-Spread   │
         │  • Risk Manager │              │  • Price Calc   │
         │  • Controller   │              │  • Signal Gen   │
         ╰─────────────────╯              ╰─────────────────╯

```
### Core Components

- **MainEngine**: Orchestrates all trading operations and component interactions
- **BybitAdapter**: Handles real-time market data streaming via WebSocket
- **MidSpreadStrategy**: Implements market making logic with configurable spread
- **BybitOrderManager**: Manages order placement, cancellation, and position tracking
- **NATS Client**: Provides reliable messaging between system components

## 📁 Project Structure

```
src/
├── engine/           # Core trading engine
│   └── main.engine.ts
├── adapter/          # Exchange adapters
│   └── bybit.adapter.ts
├── strategy/         # Trading strategies
│   └── mid.spread.strategy.ts
├── order.manager/    # Order management
│   └── bybit.order.manager.ts
├── infra/           # Infrastructure components
│   └── nats.client.ts
├── util/            # Utilities
│   └── logger.util.ts
└── enum/            # Enumerations
    └── nats.topic.enum.ts
```

## ⚙️ Configuration

The system is configured via `config.json`:

```json
{
  "symbol": "BTCUSDT",
  "depth": 1,
  "minOrderValue": 1000,
  "defaultOrderValue": 1000,
  "minOrderInterval": 1
}
```

## 🛠️ Setup & Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mm
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file with your credentials:
   ```env
   NATS_URL=nats://localhost:4222
   BYBIT_API_KEY=your_api_key
   BYBIT_API_SECRET=your_api_secret
   ```

4. **Build the project**
   ```bash
   npm run build
   ```

5. **Run the application**
   ```bash
   npm run start
   ```

## 🔧 Technical Implementation

### Market Making Strategy

The system implements a mid-spread strategy that:
- Calculates fair value from bid/ask midpoint
- Places orders at configurable spread around midpoint
- Automatically adjusts positions based on market movements
- Implements risk controls through order sizing and timing

### Real-time Data Processing

- **WebSocket Connection**: Maintains persistent connection to Bybit
- **Orderbook Processing**: Processes Level-1 orderbook updates
- **Event-driven Architecture**: Uses NATS for decoupled component communication
- **Error Recovery**: Automatic reconnection and error handling

### Order Management

- **Limit Orders**: Places buy/sell orders at calculated prices
- **Order Cancellation**: Cancels existing orders before placing new ones
- **Position Sizing**: Dynamic quantity calculation based on price and configuration
- **Rate Limiting**: Respects exchange rate limits and minimum intervals

## 🧪 Development

### Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm run lint` - Run ESLint for code quality

### Code Quality

- **TypeScript**: Strong typing for reliability and maintainability
- **ESLint**: Consistent code style and best practices
- **Modular Design**: Separation of concerns for testability
- **Error Handling**: Comprehensive logging and error management

## 🔒 Security & Risk Management

- **API Key Security**: Environment-based credential management
- **Order Limits**: Configurable minimum order values and intervals
- **Connection Monitoring**: WebSocket health checking and reconnection
- **Logging**: Comprehensive audit trail for all operations

## 📈 Performance Features

- **Asynchronous Processing**: Non-blocking I/O operations
- **Event-driven Architecture**: Low-latency message passing
- **Efficient Data Structures**: Optimized for high-frequency operations
- **Memory Management**: Proper resource cleanup and connection handling