import {connect, StringCodec} from "nats";

import Logger from "../util/logger.util";

export default class natsClient {
    url: string;
    nc: any;

    constructor(url: string) {
        this.url = url;
    }

    init = async () => {
        this.nc = await connect({servers: this.url});
        Logger.logInfo({
            message: 'Connected to NATS server',
        })
    }

    publish = (subject: string, message: string) => {
        const sc = StringCodec();
        this.nc.publish(subject, sc.encode(message));
    }

    subscribe = async (subject: string, callback: (msg: string) => void) => {
        const sc = StringCodec();
        const sub = this.nc.subscribe(subject);
        (async () => {
            for await (const m of sub) {
                callback(sc.decode(m.data));
            }
        })();
    }
}