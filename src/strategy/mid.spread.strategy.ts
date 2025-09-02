export default class MidSpreadStrategy {
    spread: number;

    constructor(spread: number) {
        this.spread = spread;
    }

    onBookUpdate = (bid: number, ask: number): { bid: number; ask: number } => {
        const midPrice = (bid + ask) / 2;
        const halfSpread = this.spread / 2;
        const ourBid = midPrice * (1 - halfSpread / 10000)
        const ourAsk = midPrice * (1 + halfSpread / 10000)
        return {
            bid: parseFloat(ourBid.toFixed(1)),
            ask: parseFloat(ourAsk.toFixed(1))
        };
    }
}