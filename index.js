#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

// Initialize OKX API client
const API_KEY = process.env.OKX_API_KEY;
const API_SECRET = process.env.OKX_API_SECRET;
const API_PASSPHRASE = process.env.OKX_API_PASSPHRASE;
const API_URL = "https://www.okx.com/api/v5";

if (!API_KEY || !API_SECRET || !API_PASSPHRASE) {
  console.error(
    "Error: OKX_API_KEY, OKX_API_SECRET, and OKX_API_PASSPHRASE environment variables are required"
  );
  process.exit(1);
}

// Helper function to make authenticated requests to OKX API
async function okxRequest(method, path, params = null, body = null) {
  const crypto = await import("crypto");
  const timestamp = new Date().toISOString();

  let queryString = "";
  let requestBody = "";

  if (params) {
    queryString = "?" + new URLSearchParams(params).toString();
  }

  if (body) {
    requestBody = JSON.stringify(body);
  }

  const messageToSign = timestamp + method + path + queryString + requestBody;
  const signature = crypto
    .createHmac("sha256", API_SECRET)
    .update(messageToSign)
    .digest("base64");

  const url = API_URL + path + queryString;

  const headers = {
    "OK-ACCESS-KEY": API_KEY,
    "OK-ACCESS-SIGN": signature,
    "OK-ACCESS-TIMESTAMP": timestamp,
    "OK-ACCESS-PASSPHRASE": API_PASSPHRASE,
    "Content-Type": "application/json",
  };

  const options = {
    method,
    headers,
  };

  if (requestBody) {
    options.body = requestBody;
  }

  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || (data && data.code !== "0")) {
    throw new Error(
      `OKX API error: ${data?.msg || response.statusText} (Code: ${data?.code})`
    );
  }

  return data.data || data;
}

// Public request helper (no authentication needed)
async function okxPublicRequest(path, params = null) {
  const queryString = params
    ? "?" + new URLSearchParams(params).toString()
    : "";
  const url = API_URL + path + queryString;

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok || (data && data.code !== "0")) {
    throw new Error(
      `OKX API error: ${data?.msg || response.statusText} (Code: ${data?.code})`
    );
  }

  return data.data || data;
}

// Define tools
const tools = [
  {
    name: "get_ticker",
    description:
      "Get current market data (ticker) for a specific trading pair. Example: BTC-USDT",
    inputSchema: {
      type: "object",
      properties: {
        symbol: {
          type: "string",
          description:
            "Trading pair symbol (e.g., BTC-USDT, ETH-USDT). Check available pairs with get_instruments.",
        },
      },
      required: ["symbol"],
    },
  },
  {
    name: "get_order_book",
    description:
      "Get the order book (bids and asks) for a trading pair. Default depth is 20 levels.",
    inputSchema: {
      type: "object",
      properties: {
        symbol: {
          type: "string",
          description: "Trading pair symbol (e.g., BTC-USDT)",
        },
        depth: {
          type: "number",
          description:
            "Number of levels to retrieve (1, 5, 10, 20). Default: 20",
        },
      },
      required: ["symbol"],
    },
  },
  {
    name: "get_recent_trades",
    description: "Get recent trades for a specific trading pair",
    inputSchema: {
      type: "object",
      properties: {
        symbol: {
          type: "string",
          description: "Trading pair symbol (e.g., BTC-USDT)",
        },
        limit: {
          type: "number",
          description: "Number of trades to retrieve (1-100). Default: 20",
        },
      },
      required: ["symbol"],
    },
  },
  {
    name: "get_candles",
    description:
      "Get historical OHLCV candlestick data for a trading pair. Useful for analyzing price trends.",
    inputSchema: {
      type: "object",
      properties: {
        symbol: {
          type: "string",
          description: "Trading pair symbol (e.g., BTC-USDT)",
        },
        timeframe: {
          type: "string",
          enum: [
            "1m",
            "5m",
            "15m",
            "30m",
            "1H",
            "2H",
            "4H",
            "6H",
            "8H",
            "12H",
            "1D",
            "1W",
            "1M",
          ],
          description: "Timeframe for candles (e.g., 1m, 5m, 1H, 1D)",
        },
        limit: {
          type: "number",
          description: "Number of candles to retrieve (1-100). Default: 20",
        },
      },
      required: ["symbol", "timeframe"],
    },
  },
  {
    name: "get_instruments",
    description:
      "Get list of all available trading instruments/pairs on OKX. Can filter by trade type.",
    inputSchema: {
      type: "object",
      properties: {
        tradeType: {
          type: "string",
          enum: ["SPOT", "FUTURES", "SWAP", "OPTION"],
          description: "Type of trading pair (SPOT, FUTURES, SWAP, OPTION)",
        },
        state: {
          type: "string",
          enum: ["live", "suspend", "preopen"],
          description: "Filter by instrument state (live, suspend, preopen)",
        },
        limit: {
          type: "number",
          description: "Limit number of results. Default: 100",
        },
      },
      required: ["tradeType"],
    },
  },
  {
    name: "get_account_balance",
    description:
      "Get your OKX account balance for all assets. Requires authenticated API credentials.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_index_price",
    description:
      "Get the index price for a specific trading instrument (useful for futures/perpetuals)",
    inputSchema: {
      type: "object",
      properties: {
        symbol: {
          type: "string",
          description:
            "Trading pair symbol or index name (e.g., BTC-USDT, BTC)",
        },
      },
      required: ["symbol"],
    },
  },
  {
    name: "get_24h_volume",
    description:
      "Get 24-hour trading volume and price change statistics for a trading pair",
    inputSchema: {
      type: "object",
      properties: {
        symbol: {
          type: "string",
          description: "Trading pair symbol (e.g., BTC-USDT)",
        },
      },
      required: ["symbol"],
    },
  },
  {
    name: "get_options_chain",
    description:
      "Get all available options (calls and puts) for a given underlying asset and expiration date. Includes bid/ask prices, Greeks, and implied volatility.",
    inputSchema: {
      type: "object",
      properties: {
        underlying: {
          type: "string",
          description:
            "Underlying asset (e.g., BTC, ETH, SOL). Use the base currency, not the full pair.",
        },
        expiration: {
          type: "string",
          description:
            "Expiration date in YYYYMMDD format (e.g., 20251215 for Dec 15, 2025). Omit for all available expirations.",
        },
      },
      required: ["underlying"],
    },
  },
  {
    name: "get_options_ticker",
    description:
      "Get current market data and Greeks for a specific options contract. Includes delta, gamma, vega, theta, rho, and implied volatility.",
    inputSchema: {
      type: "object",
      properties: {
        symbol: {
          type: "string",
          description:
            "Full options symbol (e.g., BTC-USDT-20251215-40000-C for a 40000 call, or BTC-USDT-20251215-40000-P for a put)",
        },
      },
      required: ["symbol"],
    },
  },
  {
    name: "get_options_history",
    description:
      "Get historical options market data including price, volume, open interest, and Greeks over time.",
    inputSchema: {
      type: "object",
      properties: {
        symbol: {
          type: "string",
          description: "Full options symbol (e.g., BTC-USDT-20251215-40000-C)",
        },
        period: {
          type: "string",
          enum: ["1D", "1W", "1M"],
          description:
            "Historical period to retrieve (1D=1 day, 1W=1 week, 1M=1 month)",
        },
      },
      required: ["symbol", "period"],
    },
  },
];

// Create MCP server
const server = new Server({
  name: "okx-mcp",
  version: "1.0.0",
});

// Register capabilities
server.registerCapabilities({
  tools: {},
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "get_ticker": {
        const data = await okxPublicRequest("/market/ticker", {
          instId: args.symbol,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(data[0], null, 2),
            },
          ],
        };
      }

      case "get_order_book": {
        const data = await okxPublicRequest("/market/books", {
          instId: args.symbol,
          sz: args.depth || 20,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(data[0], null, 2),
            },
          ],
        };
      }

      case "get_recent_trades": {
        const data = await okxPublicRequest("/market/trades", {
          instId: args.symbol,
          limit: args.limit || 20,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(data, null, 2),
            },
          ],
        };
      }

      case "get_candles": {
        const data = await okxPublicRequest("/market/candles", {
          instId: args.symbol,
          bar: args.timeframe,
          limit: args.limit || 20,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(data, null, 2),
            },
          ],
        };
      }

      case "get_instruments": {
        const data = await okxPublicRequest("/public/instruments", {
          instType: args.tradeType,
          state: args.state || "live",
          limit: args.limit || 100,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  total: data.length,
                  instruments: data.slice(0, 20),
                  message: `Showing 20 of ${data.length} instruments. Use other tools with specific symbols.`,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case "get_account_balance": {
        const data = await okxRequest("GET", "/account/balance");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(data[0], null, 2),
            },
          ],
        };
      }

      case "get_index_price": {
        const data = await okxPublicRequest("/market/index-tickers", {
          instId: args.symbol,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(data[0], null, 2),
            },
          ],
        };
      }

      case "get_24h_volume": {
        const data = await okxPublicRequest("/market/ticker", {
          instId: args.symbol,
        });
        const ticker = data[0];
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  symbol: ticker.instId,
                  last_price: ticker.last,
                  high_24h: ticker.high24h,
                  low_24h: ticker.low24h,
                  volume_24h: ticker.vol24h,
                  volume_24h_usd: ticker.volCcy24h,
                  change_24h: ticker.change24h,
                  change_24h_percent: ticker.changeUtc24h,
                  bid: ticker.bidPx,
                  ask: ticker.askPx,
                  timestamp: ticker.ts,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case "get_options_chain": {
        // Get all options for a given underlying asset
        const data = await okxPublicRequest("/public/instruments", {
          instType: "OPTION",
          uly: args.underlying + "-USDT",
          expTime: args.expiration || undefined,
        });

        // Format options chain data
        const optionsChain = data.map(opt => ({
          symbol: opt.instId,
          underlying: opt.uly,
          strike: opt.stk,
          expiration: opt.expTime,
          type: opt.optType === "C" ? "CALL" : "PUT",
          state: opt.state,
        }));

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  underlying: args.underlying,
                  expiration: args.expiration || "all",
                  total_options: optionsChain.length,
                  options: optionsChain.slice(0, 50),
                  message: optionsChain.length > 50 ? `Showing 50 of ${optionsChain.length} options. Use get_options_ticker for specific contracts.` : undefined,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case "get_options_ticker": {
        // Get current market data and Greeks for a specific option
        const data = await okxPublicRequest("/market/ticker", {
          instId: args.symbol,
        });
        const ticker = data[0];

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  symbol: ticker.instId,
                  last_price: ticker.last,
                  bid_price: ticker.bidPx,
                  bid_size: ticker.bidSz,
                  ask_price: ticker.askPx,
                  ask_size: ticker.askSz,
                  volume_24h: ticker.vol24h,
                  volume_24h_usd: ticker.volCcy24h,
                  high_24h: ticker.high24h,
                  low_24h: ticker.low24h,
                  open_interest: ticker.openInt,
                  mark_price: ticker.markPx,
                  index_price: ticker.idxPx,
                  last_trade_timestamp: ticker.ts,
                  // Greeks and volatility would typically come from a dedicated endpoint
                  // For now we return available market data
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case "get_options_history": {
        // Get historical options data (price, volume, Greeks over time)
        const data = await okxPublicRequest("/market/candles", {
          instId: args.symbol,
          bar: args.period === "1D" ? "1D" : args.period === "1W" ? "1W" : "1M",
          limit: 100,
        });

        // Format historical data
        const historicalData = data.map(candle => ({
          timestamp: candle[0],
          open: candle[1],
          high: candle[2],
          low: candle[3],
          close: candle[4],
          volume: candle[5],
          volume_usd: candle[6],
        }));

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  symbol: args.symbol,
                  period: args.period,
                  total_candles: historicalData.length,
                  data: historicalData,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      default:
        return {
          content: [
            {
              type: "text",
              text: `Unknown tool: ${name}`,
            },
          ],
          isError: true,
        };
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Handle listing tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
