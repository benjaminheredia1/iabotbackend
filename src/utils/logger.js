"use strict";
// /src/utils/logger.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
var LogLevel;
(function (LogLevel) {
    LogLevel["INFO"] = "INFO";
    LogLevel["WARN"] = "WARN";
    LogLevel["ERROR"] = "ERROR";
    LogLevel["DEBUG"] = "DEBUG";
    LogLevel["SUCCESS"] = "SUCCESS";
})(LogLevel || (LogLevel = {}));
var Logger = /** @class */ (function () {
    function Logger() {
    }
    Logger.prototype.formatMessage = function (level, message) {
        var timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
        return "[".concat(timestamp, "] [").concat(level, "]: ").concat(message);
    };
    /**
     * Mensajes informativos de rutina (Cian)
     */
    Logger.prototype.info = function (msg) {
        console.log("\u001B[36m".concat(this.formatMessage(LogLevel.INFO, msg), "\u001B[0m"));
    };
    /**
     * Éxitos de operaciones (Verde)
     */
    Logger.prototype.success = function (msg) {
        console.log("\u001B[32m".concat(this.formatMessage(LogLevel.SUCCESS, msg), "\u001B[0m"));
    };
    /**
     * Advertencias que no detienen el flujo (Amarillo)
     */
    Logger.prototype.warn = function (msg) {
        console.warn("\u001B[33m".concat(this.formatMessage(LogLevel.WARN, msg), "\u001B[0m"));
    };
    /**
     * Errores críticos (Rojo)
     */
    Logger.prototype.error = function (msg, error) {
        var detail = error instanceof Error ? " -> ".concat(error.message) : '';
        console.error("\u001B[31m".concat(this.formatMessage(LogLevel.ERROR, msg)).concat(detail, "\u001B[0m"));
        if (error && !(error instanceof Error)) {
            console.error('\x1b[31mDetalle del error:\x1b[0m', error);
        }
    };
    /**
     * Solo para desarrollo (Gris/Dim)
     */
    Logger.prototype.debug = function (msg) {
        console.debug("\u001B[2m".concat(this.formatMessage(LogLevel.DEBUG, msg), "\u001B[0m"));
    };
    return Logger;
}());
exports.logger = new Logger();
