export default {
    ORDERBOOK: (symbol: string, depth: number) => `orderbook.${depth}.${symbol}`,
    STRATEGY_QUOTES: (symbol: string) => `strategy.quotes.${symbol}`,
}