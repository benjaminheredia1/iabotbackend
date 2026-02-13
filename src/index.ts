import 'dotenv/config'; // Carga de variables de entorno al inicio
import { config } from './config';
import { logger } from './utils/logger';

// Importación de Servicios
import { MainServer } from './server';
import { WhisperService } from './services/whisper';
import { SocketService } from './services/socket.service';
import { HistoryService } from './services/history.service';

// Importación del Core
import { NLP } from './core/nlp';

async function bootstrap() {
  try {
    logger.info('🚀 Iniciando ecosistema Las Vegas...');

    // 1. Inicializar Servicios Base
    const socketService = new SocketService();
    const historyService = new HistoryService();
    const whisperService = new WhisperService(config.whisper);

    // 2. Inicializar el Cerebro (NLP)
    // Nota: Aquí pasamos la función de contexto. Por ahora una simplificada.
    const nlp = new NLP((phone, mode) => {
      logger.debug(`[Context] Actualizando modo ${mode} para ${phone}`);
      return true;
    });

    // 3. Inicializar Servidor Web y Sockets (inyectamos dependencias necesarias)
    const server = new MainServer(nlp, whisperService, historyService, socketService);

    // 5. Verificación de Salud de Servicios Críticos
    logger.info('🔍 Verificando conexión con Whisper...');
    const isWhisperReady = await whisperService.checkHealth();
    
    if (!isWhisperReady) {
      logger.warn('⚠️ El servicio Whisper no responde. El bot podría no procesar audios.');
    } else {
      logger.success('✅ Conexión con Whisper establecida.');
    }

    // 6. Arrancar el Servidor
    const port = Number(config.server.port) || 3000;
    await server.start(port);

    logger.success(`🏁 Servidor corriendo en puerto ${port}`);
    logger.info(`📊 Dashboard: http://localhost:${port}/dashboard`);

    // 7. Manejo de Cierre Gracioso (Graceful Shutdown)
    const shutdown = async (signal: string) => {
      logger.warn(`\n⚠️ Señal ${signal} recibida. Cerrando servidor...`);
      await server.stop();
      logger.info('👋 Servidor cerrado correctamente. ¡Hasta pronto!');
      process.exit(0);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

  } catch (error) {
    logger.error('💥 Error fatal durante el arranque:', error);
    process.exit(1);
  }
}

// Ejecutar el arranque
bootstrap();