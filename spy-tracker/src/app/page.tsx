"use client";

import { useEffect, useState } from "react";
import type { SpyData } from "./api/spy/route";

export default function Home() {
  const [data, setData] = useState<SpyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/spy");
      if (!res.ok) throw new Error("Failed to fetch");
      const spyData = await res.json();
      setData(spyData);
      setError(null);
    } catch {
      setError("Failed to load SPY data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Refresh every 60 seconds
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const formatPrice = (price: number) => `$${price.toFixed(2)}`;
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getInterpretationColor = (interpretation: string) => {
    switch (interpretation) {
      case "bullish":
        return "text-green-600 dark:text-green-400";
      case "bearish":
        return "text-red-600 dark:text-red-400";
      default:
        return "text-yellow-600 dark:text-yellow-400";
    }
  };

  const getInterpretationEmoji = (interpretation: string) => {
    switch (interpretation) {
      case "bullish":
        return "📈";
      case "bearish":
        return "📉";
      default:
        return "➡️";
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-4">
      <main className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
            SPY Tracker
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-2">
            S&P 500 ETF Price Data
          </p>
        </div>

        {loading && !data ? (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-8">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3 mx-auto"></div>
              <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2 mx-auto"></div>
              <div className="grid grid-cols-2 gap-4 mt-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-16 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 dark:bg-red-950 rounded-2xl p-8 text-center border border-red-200 dark:border-red-800">
            <p className="text-red-600 dark:text-red-400">{error}</p>
            <button
              onClick={fetchData}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : data ? (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            {/* Header with price and change */}
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    {data.symbol}
                  </span>
                  <h2 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100">
                    {formatPrice(data.close)}
                  </h2>
                </div>
                <div className="text-right">
                  <span
                    className={`text-2xl font-semibold ${
                      data.percentChange >= 0
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {data.percentChange >= 0 ? "+" : ""}
                    {data.percentChange}%
                  </span>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    from prev close
                  </p>
                </div>
              </div>
            </div>

            {/* OHLC Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-zinc-200 dark:divide-zinc-800">
              <div className="p-4 text-center">
                <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                  Open
                </span>
                <span className="block text-lg font-semibold text-zinc-900 dark:text-zinc-100 mt-1">
                  {formatPrice(data.open)}
                </span>
              </div>
              <div className="p-4 text-center">
                <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                  High
                </span>
                <span className="block text-lg font-semibold text-green-600 dark:text-green-400 mt-1">
                  {formatPrice(data.high)}
                </span>
              </div>
              <div className="p-4 text-center">
                <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                  Low
                </span>
                <span className="block text-lg font-semibold text-red-600 dark:text-red-400 mt-1">
                  {formatPrice(data.low)}
                </span>
              </div>
              <div className="p-4 text-center">
                <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                  Close
                </span>
                <span className="block text-lg font-semibold text-zinc-900 dark:text-zinc-100 mt-1">
                  {formatPrice(data.close)}
                </span>
              </div>
            </div>

            {/* Interpretation */}
            <div className="p-6 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-center gap-3">
                <span className="text-2xl">
                  {getInterpretationEmoji(data.interpretation)}
                </span>
                <span
                  className={`text-xl font-semibold capitalize ${getInterpretationColor(
                    data.interpretation
                  )}`}
                >
                  {data.interpretation}
                </span>
              </div>
              <p className="text-center text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                {data.interpretation === "bullish" &&
                  "Market showing positive momentum"}
                {data.interpretation === "bearish" &&
                  "Market showing negative momentum"}
                {data.interpretation === "sideways" &&
                  "Market trading relatively flat"}
              </p>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 bg-zinc-100 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
              <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
                Last updated: {formatDate(data.timestamp)}
              </p>
            </div>
          </div>
        ) : null}

        {/* Refresh button */}
        {data && !loading && (
          <div className="mt-6 text-center">
            <button
              onClick={fetchData}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              ↻ Refresh
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
