import fs from 'fs';
import path from 'path';
import { logger } from '../utils/logger';
import { config } from '../config';
import { ServerContext } from '../types'; // Asumiendo que moviste la interfaz a types

export class Context {
  private readonly contextsDir: string;
  private contextCache: Map<string, ServerContext>;

  constructor() {
    // Usamos la ruta centralizada en config
    this.contextsDir = path.join(config.paths.data, 'contexts');
    this.contextCache = new Map();
    this.ensureDirectories();
    logger.info('📂 Servicio de Contexto inicializado');
  }

  private ensureDirectories(): void {
    if (!fs.existsSync(this.contextsDir)) {
      fs.mkdirSync(this.contextsDir, { recursive: true });
      logger.info(`📁 Carpeta de contextos creada en: ${this.contextsDir}`);
    }
  }

  /**
   * Verifica y carga (o crea) el contexto de un servidor
   */
  public async verifyContext(serverId: string): Promise<void> {
    try {
      // 1. Check en cache primero
      if (this.contextCache.has(serverId)) return;

      const contextPath = this.getContextPath(serverId);

      // 2. Check en disco
      if (fs.existsSync(contextPath)) {
        const data = fs.readFileSync(contextPath, 'utf8');
        this.contextCache.set(serverId, JSON.parse(data));
        logger.info(`✅ Contexto cargado desde disco: ${serverId}`);
        return;
      }

      // 3. Crear nuevo si no existe
      const newContext: ServerContext = {
        serverId,
        createdAt: new Date().toISOString(),
        lastActivity: new Date().toISOString(),
        metadata: {}
      };

      this.saveToDisk(serverId, newContext);
      logger.info(`📝 Nuevo contexto generado para el servidor: ${serverId}`);

    } catch (error) {
      logger.error(`❌ Error al verificar contexto para ${serverId}`, error);
      throw new Error(`No se pudo verificar el contexto del servidor: ${serverId}`);
    }
  }

  /**
   * Obtiene el contexto (prioriza cache)
   */
  public getContext(serverId: string): ServerContext | null {
    if (this.contextCache.has(serverId)) {
      return this.contextCache.get(serverId)!;
    }

    const contextPath = this.getContextPath(serverId);
    if (!fs.existsSync(contextPath)) return null;

    try {
      const context = JSON.parse(fs.readFileSync(contextPath, 'utf8'));
      this.contextCache.set(serverId, context);
      return context;
    } catch (error) {
      logger.error(`❌ Error leyendo contexto ${serverId}`, error);
      return null;
    }
  }

  /**
   * Actualiza la metadata y sincroniza disco/cache
   */
  public updateMetadata(serverId: string, metadata: Record<string, any>): boolean {
    const context = this.getContext(serverId);
    if (!context) return false;

    try {
      const updatedContext: ServerContext = {
        ...context,
        metadata: { ...context.metadata, ...metadata },
        lastActivity: new Date().toISOString()
      };

      this.saveToDisk(serverId, updatedContext);
      logger.info(`🔄 Metadata actualizada para: ${serverId}`);
      return true;
    } catch (error) {
      logger.error(`❌ Fallo al actualizar metadata de ${serverId}`, error);
      return false;
    }
  }

  /**
   * Limpieza de archivos y memoria
   */
  public deleteContext(serverId: string): boolean {
    try {
      const contextPath = this.getContextPath(serverId);
      if (fs.existsSync(contextPath)) fs.unlinkSync(contextPath);
      
      this.contextCache.delete(serverId);
      logger.warn(`🗑️ Contexto eliminado del sistema: ${serverId}`);
      return true;
    } catch (error) {
      logger.error(`❌ Error eliminando contexto ${serverId}`, error);
      return false;
    }
  }

  // --- Helpers Privados ---

  private getContextPath(serverId: string): string {
    return path.join(this.contextsDir, `${serverId}.json`);
  }

  private saveToDisk(serverId: string, context: ServerContext): void {
    const contextPath = this.getContextPath(serverId);
    fs.writeFileSync(contextPath, JSON.stringify(context, null, 2), 'utf8');
    this.contextCache.set(serverId, context);
  }
}