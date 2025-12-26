import { NextResponse } from "next/server";

interface ChartMeta {
  regularMarketPrice: number;
  regularMarketDayHigh: number;
  regularMarketDayLow: number;
  chartPreviousClose: number;
  regularMarketTime: number;
  shortName: string;
  symbol: string;
}

interface ChartQuote {
  open: number[];
  high: number[];
  low: number[];
  close: number[];
}

interface ChartResponse {
  chart: {
    result: {
      meta: ChartMeta;
      indicators: {
        quote: ChartQuote[];
      };
    }[];
    error: null | { code: string; description: string };
  };
}

export interface SpyData {
  symbol: string;
  name: string;
  open: number;
  high: number;
  low: number;
  close: number;
  previousClose: number;
  percentChange: number;
  timestamp: number;
  interpretation: "bullish" | "bearish" | "sideways";
}

function getInterpretation(percentChange: number): "bullish" | "bearish" | "sideways" {
  if (percentChange > 0.5) return "bullish";
  if (percentChange < -0.5) return "bearish";
  return "sideways";
}

export async function GET() {
  try {
    const response = await fetch(
      "https://query1.finance.yahoo.com/v8/finance/chart/SPY?interval=1d&range=1d",
      {
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
        next: { revalidate: 60 }, // Cache for 60 seconds
      }
    );

    if (!response.ok) {
      throw new Error(`Yahoo Finance API error: ${response.status}`);
    }

    const data: ChartResponse = await response.json();

    if (data.chart.error) {
      throw new Error(data.chart.error.description);
    }

    if (!data.chart.result?.length) {
      throw new Error("No data returned from Yahoo Finance");
    }

    const result = data.chart.result[0];
    const meta = result.meta;
    const quote = result.indicators.quote[0];

    // Get today's OHLC from the quote arrays (last entry)
    const lastIndex = quote.open.length - 1;
    const open = quote.open[lastIndex] ?? meta.chartPreviousClose;
    const high = meta.regularMarketDayHigh;
    const low = meta.regularMarketDayLow;
    const close = meta.regularMarketPrice;
    const previousClose = meta.chartPreviousClose;

    const percentChange = ((close - previousClose) / previousClose) * 100;

    const spyData: SpyData = {
      symbol: meta.symbol,
      name: meta.shortName || "SPDR S&P 500 ETF",
      open,
      high,
      low,
      close,
      previousClose,
      percentChange: Number(percentChange.toFixed(2)),
      timestamp: meta.regularMarketTime * 1000,
      interpretation: getInterpretation(percentChange),
    };

    return NextResponse.json(spyData);
  } catch (error) {
    console.error("Error fetching SPY data:", error);
    return NextResponse.json(
      { error: "Failed to fetch SPY data" },
      { status: 500 }
    );
  }
}
