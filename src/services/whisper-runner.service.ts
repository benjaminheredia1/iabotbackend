import { spawn, ChildProcess } from 'child_process';
import { logger } from '../utils/logger';
import { WhisperRunnerConfig } from '../types';

export class WhisperRunner {
  private process?: ChildProcess;

  constructor(private readonly config: WhisperRunnerConfig) {}

  /**
   * Inicia el proceso de whisper-server si `autoStart` está habilitado.
   * Se opsionan las salidas a los logs para tener visibilidad.
   */
  public start(): void {
    if (!this.config.autoStart) {
      logger.info('🔕 Whisper runner configurado en modo manual (no se iniciará automáticamente).');
      return;
    }

    if (!this.config.binPath || !this.config.modelPath) {
      logger.warn('⚠️ Whisper runner configurado pero faltan rutas (binPath/modelPath).');
      return;
    }

    // expandimos ~ a home si el usuario lo escribió así
    const expandHome = (p: string) => p.replace(/^~(?=$|\/|\\)/, require('os').homedir());
    const bin = expandHome(this.config.binPath);
    const model = expandHome(this.config.modelPath);

    const args = [
      '-m', model,
      '--port', String(this.config.port),
      '--host', this.config.host,
      '--threads', String(this.config.threads),
      // append any extras al final
      ...(this.config.extraArgs || []),
    ];

    logger.info(`🔁 Lanzando whisper-server: ${bin} ${args.join(' ')}`);

    this.process = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });

    // NO registramos handlers globales (SIGINT/SIGTERM) aquí para evitar duplicidad con index.ts.
    // Solo manejamos 'exit' del proceso principal por si acaso se cierra inesperadamente sin pasar por gracefulStop.
    process.on('exit', () => this.stop());

    this.process.on('error', err => {
      logger.error('🚨 No se pudo arrancar whisper-server:', err.message);
    });

    this.process.stdout?.on('data', (chunk) => {
      logger.info(`[whisper] ${chunk.toString().trim()}`);
    });

    this.process.stderr?.on('data', (chunk) => {
      logger.error(`[whisper] ${chunk.toString().trim()}`);
    });

    this.process.on('exit', (code, signal) => {
      logger.warn(`🔴 El proceso whisper-server finalizó (code=${code} signal=${signal})`);
      this.process = undefined;
    });
  }

  /**
   * Intenta detener el proceso si sigue vivo.
   * Retorna una promesa que se resuelve cuando el proceso realmente termina.
   */
  public async stop(): Promise<void> {
    if (!this.process || this.process.killed) {
      this.process = undefined;
      return;
    }

    logger.info('🛑 Deteniendo proceso whisper-server...');
    
    return new Promise((resolve) => {
      if (!this.process) return resolve();

      // Escuchar el evento exit para saber cuando termina realmente
      this.process.once('exit', () => {
        logger.info('✅ Proceso whisper-server detenido exitosamente.');
        resolve();
      });

      // Intentar matar con SIGTERM
      this.process.kill('SIGTERM');

      // Si no muere en 5 segundos, forzar con SIGKILL
      const forceKillTimeout = setTimeout(() => {
        if (this.process && !this.process.killed) {
          logger.warn('⚠️ Whisper no respondió a SIGTERM, forzando cierre con SIGKILL...');
          this.process.kill('SIGKILL');
        }
      }, 5000);

      // Limpiar timeout si el proceso termina antes
      this.process.once('exit', () => clearTimeout(forceKillTimeout));
    });
  }
}
