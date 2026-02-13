// /src/services/history.service.ts
import fs from 'fs';
import path from 'path';
import { logger } from '../utils/logger';
import { TranscriptionRecord } from '../types';

import { ServerContext, TranslationLog } from '../types';

export class HistoryService {
  private readonly logsDir: string;

  constructor() {
    this.logsDir = path.join(process.cwd(), 'data', 'logs');
    this.ensureDirectories();
  }

  private ensureDirectories(): void {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
      logger.info(`📁 Directorio de logs creado en: ${this.logsDir}`);
    }
  }

  /**
   * Guarda una transcripción exitosa
   */
  public saveTranslation(serverId: string, transcription: string, audioSize: number, processingTime: number): void {
    const context = this.getOrInitContext(serverId);
    
    const log: TranslationLog = {
      id: `trans_${Date.now()}`,
      timestamp: new Date().toISOString(),
      audioReceived: true,
      audioSize,
      transcription,
      processingTime
    };

    this.pushAndSave(context, log);
    logger.success(`💾 Transcripción guardada para [${serverId}]`);
  }

  /**
   * Registra un error en el historial del servidor
   */
  public saveError(serverId: string, error: string, audioSize?: number): void {
    const context = this.getOrInitContext(serverId);
    
    const log: TranslationLog = {
      id: `error_${Date.now()}`,
      timestamp: new Date().toISOString(),
      audioReceived: !!audioSize,
      audioSize,
      error
    };

    this.pushAndSave(context, log);
    logger.warn(`⚠️ Error registrado para [${serverId}]: ${error}`);
  }

  /**
   * Obtiene estadísticas globales de uso
   */
  public getGlobalStats() {
    const files = fs.readdirSync(this.logsDir).filter(f => f.endsWith('.json'));
    let totalTranslations = 0;
    let totalErrors = 0;

    files.forEach(file => {
      const data: ServerContext = JSON.parse(fs.readFileSync(path.join(this.logsDir, file), 'utf8'));
      const translations = data.translations ?? [];
      totalTranslations += translations.filter(t => !t.error).length;
      totalErrors += translations.filter(t => t.error).length;
    });

    return { totalServers: files.length, totalTranslations, totalErrors };
  }

  /**
   * Devuelve las N transcripciones más recientes (agregadas de todos los servidores).
   */
  public getRecentTranscriptions(limit = 50): TranscriptionRecord[] {
    const files = fs.readdirSync(this.logsDir).filter(f => f.endsWith('.json'));
    const all: TranscriptionRecord[] = [];

    files.forEach(file => {
      const data: ServerContext = JSON.parse(fs.readFileSync(path.join(this.logsDir, file), 'utf8'));
      const translations = data.translations ?? [];
      translations.forEach(t => {
        all.push({
          id: t.id,
          serverId: data.serverId,
          timestamp: new Date(t.timestamp),
          duration: t.processingTime ?? undefined,
          text: t.transcription ?? '',
          status: t.error ? 'error' : 'success',
          error: t.error
        });
      });
    });

    // Orden descendente por timestamp y limitar
    all.sort((a, b) => +new Date(b.timestamp as any) - +new Date(a.timestamp as any));
    return all.slice(0, limit);
  }

  /**
   * HELPERS PRIVADOS
   */
  private getOrInitContext(serverId: string): ServerContext {
    const filePath = path.join(this.logsDir, `${serverId}.json`);
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as ServerContext;
      parsed.translations = parsed.translations ?? [];
      return parsed;
    }
    return {
      serverId,
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      translations: []
    };
  }

  /**
   * Devuelve el contexto (historial) de un servidor, o null si no existe.
   */
  public getServerContext(serverId: string): ServerContext | null {
    const filePath = path.join(this.logsDir, `${serverId}.json`);
    if (!fs.existsSync(filePath)) return null;
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as ServerContext;
    parsed.translations = parsed.translations ?? [];
    return parsed;
  }

  private pushAndSave(context: ServerContext, log: TranslationLog): void {
    context.translations = context.translations ?? [];
    context.translations.push(log);
    context.lastActivity = new Date().toISOString();

    // Mantener solo los últimos 100 registros para no saturar el disco
    if (context.translations.length > 100) {
      context.translations = context.translations.slice(-100);
    }

    const filePath = path.join(this.logsDir, `${context.serverId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(context, null, 2), 'utf8');
  }

  /**
   * Elimina todos los ficheros de historial y devuelve el número de servidores limpiados.
   */
  public clearAll(): number {
    const files = fs.readdirSync(this.logsDir).filter(f => f.endsWith('.json'));
    files.forEach(f => fs.unlinkSync(path.join(this.logsDir, f)));
    return files.length;
  }
}