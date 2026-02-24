import 'dotenv/config'; // Carga de variables de entorno al inicio
import { config } from './config';
import { logger } from './utils/logger';

// Importación de Servicios
import { MainServer } from './server';
import { WhisperService } from './services/whisper';
import { WhisperRunner } from './services/whisper-runner.service';
import { WhisperRunnerConfig } from './types';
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

    // Si queremos iniciar también el binario de whisper.cpp
    const runnerConfig: WhisperRunnerConfig = config.whisper.runner;
    const whisperRunner = new WhisperRunner(runnerConfig);
    whisperRunner.start();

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
    
    let isWhisperReady = false;
    const maxRetries = 10;
    const retryDelay = 3000;

    for (let i = 0; i < maxRetries; i++) {
      isWhisperReady = await whisperService.checkHealth();
      if (isWhisperReady) break;
      
      if (config.whisper.runner.autoStart) {
        logger.info(`⏳ Esperando a que Whisper termine de cargar el modelo... (${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      } else {
        break;
      }
    }
    
    if (!isWhisperReady) {
      logger.warn('⚠️ El servicio Whisper no responde tras varios intentos. El bot podría no procesar audios.');
    } else {
      logger.success('✅ Conexión con Whisper establecida y lista.');
    }

    // 6. Arrancar el Servidor
    const port = Number(config.server.port) || 3000;
    await server.start(port);

    logger.success(`🏁 Servidor corriendo en puerto ${port}`);
    logger.info(`📊 Dashboard: http://localhost:${port}/dashboard`);

    // 7. Manejo de cierre gracioso (Graceful Shutdown)
    // cerramos tanto el servidor HTTP como el runner de whisper si fue arrancado
    const gracefulStop = async (signal: string) => {
      logger.warn(`\n⚠️ Señal ${signal} recibida. Cerrando ecosistema...`);
      
      try {
        // Damos tiempo al servidor web para cerrar conexiones
        await server.stop();

        // Detenemos el proceso satélite (whisper) y esperamos a que muera realmente
        await whisperRunner.stop();
      } catch (err) {
        logger.error('Error durante el cierre:', err);
      }
      
      logger.info('👋 Servidor cerrado correctamente. ¡Hasta pronto!');
      process.exit(0);
    };

    process.on('SIGINT', () => gracefulStop('SIGINT'));
    process.on('SIGTERM', () => gracefulStop('SIGTERM'));

  } catch (error) {
    logger.error('💥 Error fatal durante el arranque:', error);
    process.exit(1);
  }
}

// Ejecutar el arranque
bootstrap();