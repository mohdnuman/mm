import WebSocket from 'ws';

import Logger from "../util/logger.util";
import natsTopicEnum from "../enum/nats.topic.enum";

export default class BybitAdapter {
    symbol: string;
    depth: number;
    ws: WebSocket;
    natsClient: any;

    constructor(symbol: string, depth: number = 1, natsClient: any) {
        this.symbol = symbol;
        this.depth = depth;
        this.natsClient = natsClient;

        this.ws = new WebSocket("wss://stream.bybit.com/v5/public/spot");

        this.ws.on('open', () => {
            Logger.logInfo({
                message: 'WebSocket connection opened',
                symbol: this.symbol,
                depth: this.depth
            });
            this.ws.send(JSON.stringify({
                op: 'subscribe',
                args: [`orderbook.${depth}.${symbol}`]
            }));
        });

        this.ws.on('message', (data: WebSocket.Data) => {
            const update = JSON.parse(data.toString());

            if (update.topic === `orderbook.${depth}.${symbol}`) {
                const {b, a} = update.data;
                const topBid = b.length ? parseFloat(b[0][0]) : null;
                const topAsk = a.length ? parseFloat(a[0][0]) : null;

                this.natsClient.publish(natsTopicEnum.ORDERBOOK(this.symbol, this.depth), JSON.stringify({
                    symbol: this.symbol,
                    bid: topBid,
                    ask: topAsk,
                    timestamp: Date.now()
                }));
            }
        });

        this.ws.on('close', () => {
            Logger.logInfo({
                message: 'WebSocket connection closed',
                symbol: this.symbol
            });
        });

        this.ws.on('error', (error: Error) => {
            Logger.logError(error);
        });
    }
}