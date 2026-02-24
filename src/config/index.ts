import 'dotenv/config'; 
import { WhisperConfig } from '../types';

interface Config {
  whisper: WhisperConfig & { runner: import('../types').WhisperRunnerConfig };
  server: {
    port: number;
    env: string;
  };
  paths: {
    data: string;
    logs: string;
  };
}

export const config: Config = {
  whisper: {
    // Usamos la URL del motor de Whisper (local o remoto)
    baseUrl: process.env.WHISPER_URL || 'http://localhost:8080',
    // Aseguramos que el timeout sea un número válido
    timeout: parseInt(process.env.WHISPER_TIMEOUT || '60000', 10),
    // Opciones para arrancar un binario local de whisper.cpp en modo servidor
    runner: {
      binPath: process.env.WHISPER_BIN_PATH || '',
      modelPath: process.env.WHISPER_MODEL_PATH || '',
      port: parseInt(process.env.WHISPER_PORT || '8080', 10),
      host: process.env.WHISPER_HOST || '0.0.0.0',
      threads: parseInt(process.env.WHISPER_THREADS || '4', 10),
      autoStart: (process.env.WHISPER_AUTO_START || 'true').toLowerCase() === 'true',
      extraArgs: process.env.WHISPER_RUNNER_ARGS ? process.env.WHISPER_RUNNER_ARGS.split(' ') : [],
    }
  },

  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    env: process.env.NODE_ENV || 'development',
  },

  paths: {
    data: process.env.DATA_PATH || './data',
    logs: process.env.LOGS_PATH || './data/logs',
  }
};

/**
 * Validaciones de arranque
 */
const validateConfig = () => {
  const errors: string[] = [];

  if (!config.whisper.baseUrl.startsWith('http')) {
    errors.push('-> WHISPER_URL debe empezar con http:// o https://');
  }

  if (isNaN(config.whisper.timeout)) {
    errors.push('-> WHISPER_TIMEOUT debe ser un número válido.');
  }

  // si el runner está activado , comprobamos rutas
  if (config.whisper.runner.autoStart) {
    if (!config.whisper.runner.binPath) {
      errors.push('-> WHISPER_BIN_PATH es obligatorio si WHISPER_AUTO_START=true');
    }
    if (!config.whisper.runner.modelPath) {
      errors.push('-> WHISPER_MODEL_PATH es obligatorio si WHISPER_AUTO_START=true');
    }
    if (isNaN(config.whisper.runner.port)) {
      errors.push('-> WHISPER_PORT debe ser un número válido');
    }
    if (isNaN(config.whisper.runner.threads)) {
      errors.push('-> WHISPER_THREADS debe ser un número válido');
    }
  }

  if (errors.length > 0) {
    console.error('❌ Error en la configuración de entorno:');
    errors.forEach(err => console.error(err));
    // En entornos críticos, podrías forzar el cierre aquí:
    // process.exit(1);
  }
};

validateConfig();