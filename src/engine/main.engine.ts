import dotenv from 'dotenv';

dotenv.config({path: "../../.env"});

import Logger from '../util/logger.util';
import natsClient from '../infra/nats.client';
import BybitAdapter from '../adapter/bybit.adapter';
import MidSpreadStrategy from '../strategy/mid.spread.strategy';
import BybitOrderManager from "../order.manager/bybit.order.manager";

import config from '../../config.json';
import natsTopicEnum from '../enum/nats.topic.enum';

class MainEngine {
    symbol: string;
    depth: number;
    natsClient: natsClient;
    lastOrderPlacedAt: number = 0;
    orderManager: BybitOrderManager;
    adapter: BybitAdapter | undefined;
    strategy: MidSpreadStrategy | undefined;

    constructor(symbol: string, depth: number = 1) {
        this.symbol = symbol;
        this.depth = depth;
        this.strategy = new MidSpreadStrategy(50);
        this.natsClient = new natsClient(process.env['NATS_URL'] || "");
        this.orderManager = new BybitOrderManager(process.env["BYBIT_API_KEY"] || "", process.env["BYBIT_API_SECRET"] || "");
    }

    init = async () => {
        await this.natsClient.init();
        this.adapter = new BybitAdapter(this.symbol, this.depth, this.natsClient);
        await this.natsClient.subscribe(natsTopicEnum.ORDERBOOK(this.symbol, this.depth), this.onBookUpdate);
        await this.natsClient.subscribe(natsTopicEnum.STRATEGY_QUOTES(this.symbol), this.onQuoteUpdate);
    }

    calculateOrderQuantity = (price: number): number => {
        const quantity = config.defaultOrderValue / price;
        return Math.max(quantity, config.minOrderValue / price);
    }

    canPlaceOrder = (): boolean => {
        return (Date.now() - this.lastOrderPlacedAt) > (config.minOrderInterval * 1000);
    }

    onBookUpdate = async (data: string) => {
        const {bid, ask} = JSON.parse(data) as { bid: number; ask: number };
        const quote = this.strategy?.onBookUpdate(bid, ask);
        this.natsClient.publish(natsTopicEnum.STRATEGY_QUOTES(this.symbol), JSON.stringify(quote));
    }

    onQuoteUpdate = async (data: string) => {
        const {bid, ask} = JSON.parse(data) as { bid: number; ask: number };
        if (!this.canPlaceOrder()) {
            return;
        }

        this.lastOrderPlacedAt = Date.now();

        const bidQuantity = this.calculateOrderQuantity(bid);
        const askQuantity = this.calculateOrderQuantity(ask);

        //cancel all orders
        await this.orderManager.cancelAllLimitOrders(this.symbol)

        //place new orders
        await this.orderManager.sendLimitOrder(this.symbol, 'Buy', bid, bidQuantity);
        await this.orderManager.sendLimitOrder(this.symbol, 'Sell', ask, askQuantity);
    }
}

(async () => {
    try {
        const engine = new MainEngine(config.symbol, config.depth);
        await engine.init();
    } catch (error) {
        Logger.logError(error);
        process.exit(1);
    }
})()