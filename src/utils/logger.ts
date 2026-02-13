// /src/utils/logger.ts

enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG',
  SUCCESS = 'SUCCESS'
}

class Logger {
  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    return `[${timestamp}] [${level}]: ${message}`;
  }

  /**
   * Mensajes informativos de rutina (Cian)
   */
  info(msg: string) {
    console.log(`\x1b[36m${this.formatMessage(LogLevel.INFO, msg)}\x1b[0m`);
  }

  /**
   * Éxitos de operaciones (Verde)
   */
  success(msg: string) {
    console.log(`\x1b[32m${this.formatMessage(LogLevel.SUCCESS, msg)}\x1b[0m`);
  }

  /**
   * Advertencias que no detienen el flujo (Amarillo)
   */
  warn(msg: string) {
    console.warn(`\x1b[33m${this.formatMessage(LogLevel.WARN, msg)}\x1b[0m`);
  }

  /**
   * Errores críticos (Rojo)
   */
  error(msg: string, error?: unknown) {
    const detail = error instanceof Error ? ` -> ${error.message}` : '';
    console.error(`\x1b[31m${this.formatMessage(LogLevel.ERROR, msg)}${detail}\x1b[0m`);
    
    if (error && !(error instanceof Error)) {
        console.error('\x1b[31mDetalle del error:\x1b[0m', error);
    }
  }

  /**
   * Solo para desarrollo (Gris/Dim)
   */
  debug(msg: string) {
    console.debug(`\x1b[2m${this.formatMessage(LogLevel.DEBUG, msg)}\x1b[0m`);
  }
}

export const logger = new Logger();