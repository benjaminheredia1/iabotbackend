import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { logger } from '../utils/logger';
import { TranscriptionRecord } from '../types';

/**
 * Definición de los nombres de eventos para evitar strings mágicos
 */
enum SocketEvents {
  NEW_TRANSCRIPTION = 'transcription:new',
  ERROR_TRANSCRIPTION = 'transcription:error',
  // Normalizado a plural para coincidir con el cliente (dashboard)
  CLEAR_HISTORY = 'transcriptions:cleared',
  STATS_UPDATE = 'transcription:stats' // Para actualizar contadores en vivo
}

export class SocketService {
  private io: SocketIOServer | null = null;

  /**
   * Inicializa el servidor de WebSockets
   */
  public initialize(httpServer: HTTPServer, historyService?: import('./history.service').HistoryService): void {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    });

    this.io.on('connection', (socket: Socket) => {
      logger.info(`🔌 Cliente conectado al Dashboard: ${socket.id}`);

      // Emitir historial inicial si tenemos HistoryService
      if (historyService) {
        const recent = historyService.getRecentTranscriptions(50);
        socket.emit('transcriptions:history', { count: recent.length, transcriptions: recent });
      }

      // Atender peticiones del cliente
      socket.on('transcriptions:request', () => {
        if (!historyService) {
          socket.emit('transcriptions:history', { count: 0, transcriptions: [] });
          return;
        }
        const recent = historyService.getRecentTranscriptions(50);
        socket.emit('transcriptions:history', { count: recent.length, transcriptions: recent });
      });

      socket.on('disconnect', () => {
        logger.info(`🔌 Cliente desconectado: ${socket.id}`);
      });
    });

    logger.info('✅ WebSockets configurados y listos.');
  }

  /**
   * Emite una nueva transcripción exitosa
   */
  public emitNewTranscription(record: TranscriptionRecord): void {
    this.safeEmit(SocketEvents.NEW_TRANSCRIPTION, record);
  }

  /**
   * Emite un error de transcripción
   */
  public emitError(errorRecord: TranscriptionRecord): void {
    this.safeEmit(SocketEvents.ERROR_TRANSCRIPTION, errorRecord);
  }

  /**
   * Notifica la limpieza del historial
   */
  public emitClear(): void {
    this.safeEmit(SocketEvents.CLEAR_HISTORY, { timestamp: new Date() });
  }

  /**
   * Emite estadísticas actualizadas (útil para el contador del dashboard)
   */
  public emitStats(stats: any): void {
    this.safeEmit(SocketEvents.STATS_UPDATE, stats);
  }

  /**
   * Helper privado para emitir solo si el servidor IO está listo
   */
  private safeEmit(event: string, data: any): void {
    if (!this.io) {
      logger.warn(`⚠️ Intento de emitir evento "${event}" antes de inicializar Socket.io`);
      return;
    }
    this.io.emit(event, data);
  }
}