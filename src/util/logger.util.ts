const logger = require("numan-logger");

class Logger {
    logInfo(message: string | object) {
        logger.logInfo(message);
    }

    logError(message: string | object | unknown | Error) {
        logger.logError(message);
    }

    logWarning(message: string | object) {
        logger.logWarning(message);
    }
}

export default new Logger();