# OKX MCP - Model Context Protocol Server

A Model Context Protocol (MCP) server that provides real-time market data access to the OKX cryptocurrency exchange.

## Features

Query market data from OKX including:
- **Ticker data** - Current prices, volume, high/low
- **Order books** - Bids and asks at multiple price levels
- **Trade history** - Recent trades with prices and quantities
- **OHLCV candles** - Historical price data for technical analysis
- **Trading instruments** - List all available pairs and their details
- **Account balance** - Your account holdings (requires authentication)
- **Index prices** - Futures and perpetuals index prices
- **24h statistics** - Volume and price change metrics
- **Options chain** - All available calls and puts for any underlying asset
- **Options ticker** - Current market data for specific option contracts
- **Options history** - Historical options price and volume trends

## Installation

This server is already installed and configured. To use it with Claude Code:

```bash
claude mcp list  # Verify OKX MCP is connected
```

## Configuration

The OKX MCP is already configured with your API credentials in your Claude Code settings:

```json
{
  "okx": {
    "type": "stdio",
    "command": "node",
    "args": ["/home/user/Desktop/claude/okx-mcp/index.js"],
    "env": {
      "OKX_API_KEY": "your-api-key",
      "OKX_API_SECRET": "your-api-secret",
      "OKX_API_PASSPHRASE": "your-api-passphrase"
    }
  }
}
```

## Available Tools

### get_ticker
Get current market data for a trading pair.

**Parameters:**
- `symbol` (required): Trading pair symbol (e.g., `BTC-USDT`, `ETH-USDT`)

**Example:** Get Bitcoin price
```
Query: Get the current price of BTC-USDT
```

### get_order_book
Get the order book (bids and asks) for a trading pair.

**Parameters:**
- `symbol` (required): Trading pair symbol
- `depth` (optional): Number of levels (1, 5, 10, 20). Default: 20

**Example:** Check buy/sell pressure
```
Query: Show me the order book for ETH-USDT with depth of 10
```

### get_recent_trades
Get recent trades for a specific trading pair.

**Parameters:**
- `symbol` (required): Trading pair symbol
- `limit` (optional): Number of trades (1-100). Default: 20

**Example:** See recent activity
```
Query: Get the last 50 trades for SOL-USDT
```

### get_candles
Get historical OHLCV candlestick data for technical analysis.

**Parameters:**
- `symbol` (required): Trading pair symbol
- `timeframe` (required): Candle timeframe
  - Minutes: `1m`, `5m`, `15m`, `30m`
  - Hours: `1H`, `2H`, `4H`, `6H`, `8H`, `12H`
  - Daily/Weekly/Monthly: `1D`, `1W`, `1M`
- `limit` (optional): Number of candles (1-100). Default: 20

**Example:** Analyze price trends
```
Query: Get 1-hour candles for BTC-USDT over the last 24 hours
```

### get_instruments
Get list of all available trading instruments/pairs on OKX.

**Parameters:**
- `tradeType` (required): Type of trading pair
  - `SPOT`: Spot trading
  - `FUTURES`: Perpetual and dated futures
  - `SWAP`: Perpetual swap contracts
  - `OPTION`: Options contracts
- `state` (optional): Filter by state (`live`, `suspend`, `preopen`). Default: live
- `limit` (optional): Number of results. Default: 100

**Example:** Find available pairs
```
Query: List all live spot trading pairs on OKX
```

### get_account_balance
Get your OKX account balance for all assets.

**Parameters:** None

**Example:** Check your holdings
```
Query: What's my account balance on OKX?
```

### get_index_price
Get the index price for a specific trading instrument.

**Parameters:**
- `symbol` (required): Trading pair symbol or index name (e.g., `BTC-USDT`, `BTC`)

**Example:** Check perpetual index
```
Query: Get the index price for BTC perpetual contracts
```

### get_24h_volume
Get 24-hour trading volume and price change statistics.

**Parameters:**
- `symbol` (required): Trading pair symbol

**Example:** Analyze market activity
```
Query: Get the 24-hour volume and change for DOGE-USDT
```

### get_options_chain
Get all available options (calls and puts) for a given underlying asset and expiration date. Includes bid/ask prices, strikes, and contract details.

**Parameters:**
- `underlying` (required): Underlying asset (e.g., `BTC`, `ETH`, `SOL`). Use the base currency, not the full pair.
- `expiration` (optional): Expiration date in YYYYMMDD format (e.g., `20251215` for Dec 15, 2025). Omit to get all expirations.

**Example:** Find available options
```
Query: Show me all available BTC call and put options
Query: Get all ETH options expiring on 2025-12-31
```

### get_options_ticker
Get current market data for a specific options contract. Includes bid/ask prices, volume, open interest, mark price, and index price.

**Parameters:**
- `symbol` (required): Full options symbol (e.g., `BTC-USDT-20251215-40000-C` for a 40000 call, or `BTC-USDT-20251215-40000-P` for a put)

**Example:** Monitor option prices
```
Query: Get current market data for BTC-USDT-20251231-50000-C
```

### get_options_history
Get historical options market data including price, volume, and open interest over time.

**Parameters:**
- `symbol` (required): Full options symbol (e.g., `BTC-USDT-20251215-40000-C`)
- `period` (required): Historical period to retrieve
  - `1D`: 1 day of data
  - `1W`: 1 week of data
  - `1M`: 1 month of data

**Example:** Analyze options trends
```
Query: Get 1-day historical data for BTC-USDT-20251231-50000-C
```

## Examples

### Find the best trading pair
```
I need to find which altcoin has the highest 24h volume. Show me the top 10 spot trading pairs.
```

### Monitor price action
```
Get BTC-USDT 5-minute candles for the last 2 hours to see if we're in an uptrend.
```

### Check market depth
```
Show me the order book for ETH-USDT to see if there's strong buy support.
```

### Analyze recent trades
```
What was the volume of the last 30 trades for SOL-USDT? Are buyers or sellers more aggressive?
```

### Monitor your portfolio
```
What's my current account balance on OKX?
```

### Analyze options markets
```
Show me all available BTC options with their strike prices and expiration dates.
```

### Monitor options volatility
```
Get the current price and market data for BTC-USDT-20251231-50000-C (BTC 50K call expiring end of year).
```

### Study options trends
```
Get 1-week historical data for ETH-USDT-20251231-2000-P to see how this put option has moved.
```

## API Documentation

For more details on OKX API endpoints:
- Official OKX API Docs: https://www.okx.com/docs-v5/en/

### Options API Details

**Important findings about OKX options:**

#### Instrument Families
OKX organizes options by `instFamily`:
- **BTC-USD**: Bitcoin options settled in BTC
- **ETH-USD**: Ethereum options settled in ETH
- **BTC-USDT**: Bitcoin options settled in USDT (stablecoins)
- **ETH-USDC**: Ethereum options settled in USDC (stablecoins)

#### Instrument ID Format
Options use the format: `{BASE}-{QUOTE}-{EXPIRY}-{STRIKE}-{TYPE}`

Examples:
- `BTC-USD-251128-126000-C` - BTC call, strike $126,000, expires Nov 28, 2025
- `ETH-USDC-260130-4000-P` - ETH put, strike $4,000, expires Jan 30, 2026
- `SOL-USDC-251215-200-C` - SOL call, strike $200, expires Dec 15, 2025

Where:
- **EXPIRY**: YYMMDD format (e.g., `251128` = November 28, 2025)
- **STRIKE**: Strike price in quote currency
- **TYPE**: `C` for call, `P` for put

#### Pricing Currency ⚠️ CRITICAL
**OKX options are priced in the settlement currency, NOT the quote currency!**

Example for `BTC-USD-251128-126000-C`:
- Settlement Currency (`settleCcy`): **BTC**
- Mark Price: `0.0017` = **0.0017 BTC** (not USD!)
- USD Value: `0.0017 BTC × $105,900/BTC = $180.03 USD`

**Always check the `settleCcy` field in instrument details!**

#### Contract Specifications
Each options contract has:
- `ctVal`: Contract value (usually `1`)
- `ctMult`: Contract multiplier (usually `0.01` for BTC-USD options)
- `settleCcy`: Settlement currency (what the option pays out in)
- `tickSz`: Minimum price increment (e.g., `0.0001` BTC)

Example contract details:
```json
{
  "instId": "BTC-USD-251128-126000-C",
  "instFamily": "BTC-USD",
  "stk": "126000",
  "settleCcy": "BTC",
  "ctVal": "1",
  "ctMult": "0.01",
  "tickSz": "0.0001"
}
```

#### Getting Options Data

**List all options for an instrument family:**
```bash
curl "https://www.okx.com/api/v5/public/instruments?instType=OPTION&instFamily=BTC-USD"
```

**Get ticker/pricing for a specific option:**
```bash
curl "https://www.okx.com/api/v5/market/ticker?instId=BTC-USD-251128-126000-C"
```

**Available expirations:**
```bash
curl "https://www.okx.com/api/v5/public/instruments?instType=OPTION&instFamily=BTC-USD"
# Then extract unique YYMMDD values from instrument IDs
```

#### Common Pitfalls

1. **Wrong currency assumption**: Assuming prices are in USD when they're in BTC
   - ❌ Wrong: `mark_price = 0.0017` → "Option costs $0.0017"
   - ✅ Right: `mark_price = 0.0017` → "Option costs 0.0017 BTC = $180"

2. **Missing instFamily parameter**: Options require `instFamily`, not just `uly`
   - ❌ Wrong: `instType=OPTION&uly=BTC-USD`
   - ✅ Right: `instType=OPTION&instFamily=BTC-USD`

3. **Invalid instrument IDs**: Must match exact format
   - ❌ Wrong: `BTC-USD-11282025-126000-CALL`
   - ✅ Right: `BTC-USD-251128-126000-C`

#### Liquidity Notes
Based on empirical testing (November 2025):
- **Better liquidity**: Deribit generally has better options liquidity
- **OKX advantages**: More expiration dates available, integrated with spot/futures
- **Best for**: Programmatic access, research, backtesting
- **Strike coverage**: Wide range typically 50%-200% of spot price

## Troubleshooting

### MCP not connecting
Verify the server is running:
```bash
OKX_API_KEY=your-key OKX_API_SECRET=your-secret OKX_API_PASSPHRASE=your-pass node index.js
```

### Rate limiting
OKX API has rate limits. If you get rate limit errors, wait a moment before making the next request.

### Invalid credentials
Double-check your API credentials in the Claude Code MCP configuration. Ensure:
- API Key is correct
- API Secret is correct
- API Passphrase is correct (exact case-sensitive string)
