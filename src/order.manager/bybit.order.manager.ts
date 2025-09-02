import {RestClientV5, OrderSideV5, OrderTypeV5, OrderTimeInForceV5} from 'bybit-api';

import Logger from '../util/logger.util';

export default class BybitOrderManager {
    client: RestClientV5;

    constructor(apiKey: string, apiSecret: string, isTestnet: boolean = true) {
        console.log(apiKey);
        this.client = new RestClientV5({
            key: apiKey,
            secret: apiSecret,
            testnet: isTestnet,
        })
    }

    formatPrice = (price: number, precision: number = 2) => {
        return price.toFixed(precision);
    }

    formatQuantity = (quantity: number, precision: number = 2) => {
        return quantity.toFixed(precision);
    }

    sendLimitOrder = async (symbol: string, side: string, price: number, quantity: number, tif: string = "GTC") => {
        try {
            if (!symbol || !side || !price || !quantity) {
                throw new Error(`Missing args! symbol: ${symbol}, side: ${side}, price: ${price}, quantity: ${quantity}`);
            }

            const formattedPrice = this.formatPrice(price);
            const formattedQuantity = this.formatQuantity(quantity);
            const order = await this.client.submitOrder({
                "category": "linear",
                "symbol": symbol,
                "side": side as OrderSideV5,
                "orderType": "Limit" as OrderTypeV5,
                "qty": formattedQuantity,
                "price": formattedPrice,
                "timeInForce": tif as OrderTimeInForceV5,
            });
            if(order.retCode !== 0) {
                throw new Error(`Failed to place order: ${order.retMsg}`);
            }

            Logger.logInfo({
                message: `Limit order placed!`,
                symbol: symbol,
                side: side,
                quantity: formattedQuantity,
                price: formattedPrice,
                orderId: order.result?.orderId,
                timestamp: order.time
            })
        } catch (error) {
            throw error;
        }
    }

    cancelAllLimitOrders = async (symbol: string) => {
        try {
            if (!symbol) {
                throw new Error(`Missing args! symbol: ${symbol}`);
            }

            const response = await this.client.cancelAllOrders({
                "category": "linear",
                "symbol": symbol,
            });
            if(response.retCode !== 0) {
                throw new Error(`Failed to cancel orders: ${response.retMsg}`);
            }

            Logger.logInfo({
                message: `All limit orders cancelled!`,
                symbol: symbol,
                cancelledOrderIds: response.result?.list.map(o => o.orderId).join(', '),
                timestamp: response.time
            })
        } catch (error) {
            throw error;
        }
    }
}