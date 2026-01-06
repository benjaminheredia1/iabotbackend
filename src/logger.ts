// /src/logger.ts
import fs from 'fs';
import path from 'path';

interface TranslationLog {
  id: string;
  timestamp: string;
  audioReceived: boolean;
  audioSize?: number;
  transcription?: string;
  error?: string;
  processingTime?: number;
}

interface ServerContext {
  serverId: string;
  createdAt: string;
  lastActivity: string;
  translations: TranslationLog[];
}

export class Logger {
  private logsDir: string;

  constructor() {
    this.logsDir = path.join(process.cwd(), 'data', 'logs');
    this.ensureDirectories();
    console.log('📝 Logger inicializado');
  }

  private ensureDirectories(): void {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
      console.log(`📁 Directorio de logs creado: ${this.logsDir}`);
    }
  }

  /**
   * Guarda la transcripción para un servidor
   */
  public saveTranslation(
    serverId: string,
    transcription: string,
    audioSize: number,
    processingTime: number
  ): boolean {
    try {
      console.log(`💾 Guardando transcripción para servidor: ${serverId}`);
      
      const serverLogPath = path.join(this.logsDir, `${serverId}.json`);
      
      // Leer o crear contexto del servidor
      let serverContext: ServerContext;
      
      if (fs.existsSync(serverLogPath)) {
        serverContext = JSON.parse(fs.readFileSync(serverLogPath, 'utf8'));
      } else {
        serverContext = {
          serverId: serverId,
          createdAt: new Date().toISOString(),
          lastActivity: new Date().toISOString(),
          translations: []
        };
      }

      // Crear log de traducción
      const translationLog: TranslationLog = {
        id: `trans_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        audioReceived: true,
        audioSize: audioSize,
        transcription: transcription,
        processingTime: processingTime
      };

      // Agregar a historial
      serverContext.translations.push(translationLog);
      serverContext.lastActivity = new Date().toISOString();

      // Mantener solo últimas 100 traducciones
      if (serverContext.translations.length > 100) {
        serverContext.translations = serverContext.translations.slice(-100);
      }

      // Guardar archivo
      fs.writeFileSync(serverLogPath, JSON.stringify(serverContext, null, 2), 'utf8');
      
      console.log(`✅ Transcripción guardada exitosamente para ${serverId}`);
      console.log(`📊 Total traducciones: ${serverContext.translations.length}`);
      
      return true;

    } catch (error) {
      console.error(`❌ Error guardando transcripción:`, error);
      return false;
    }
  }

  /**
   * Registra un error de transcripción
   */
  public saveError(
    serverId: string,
    error: string,
    audioSize?: number,
    processingTime?: number
  ): boolean {
    try {
      console.log(`⚠️ Guardando error para servidor: ${serverId}`);
      
      const serverLogPath = path.join(this.logsDir, `${serverId}.json`);
      
      let serverContext: ServerContext;
      
      if (fs.existsSync(serverLogPath)) {
        serverContext = JSON.parse(fs.readFileSync(serverLogPath, 'utf8'));
      } else {
        serverContext = {
          serverId: serverId,
          createdAt: new Date().toISOString(),
          lastActivity: new Date().toISOString(),
          translations: []
        };
      }

      const errorLog: TranslationLog = {
        id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        audioReceived: audioSize !== undefined,
        audioSize: audioSize,
        error: error,
        processingTime: processingTime
      };

      serverContext.translations.push(errorLog);
      serverContext.lastActivity = new Date().toISOString();

      if (serverContext.translations.length > 100) {
        serverContext.translations = serverContext.translations.slice(-100);
      }

      fs.writeFileSync(serverLogPath, JSON.stringify(serverContext, null, 2), 'utf8');
      
      console.log(`✅ Error registrado para ${serverId}`);
      
      return true;

    } catch (error) {
      console.error(`❌ Error registrando error:`, error);
      return false;
    }
  }

  /**
   * Obtiene el historial de un servidor
   */
  public getServerHistory(serverId: string): ServerContext | null {
    try {
      const serverLogPath = path.join(this.logsDir, `${serverId}.json`);
      
      if (!fs.existsSync(serverLogPath)) {
        console.log(`❌ No hay historial para servidor: ${serverId}`);
        return null;
      }

      const serverContext: ServerContext = JSON.parse(fs.readFileSync(serverLogPath, 'utf8'));
      
      console.log(`📖 Historial consultado: ${serverId}`);
      console.log(`📊 Total traducciones: ${serverContext.translations.length}`);
      
      return serverContext;

    } catch (error) {
      console.error(`❌ Error obteniendo historial:`, error);
      return null;
    }
  }

  /**
   * Lista todos los servidores con logs
   */
  public listServers(): Array<{ serverId: string; translationsCount: number; lastActivity: string }> {
    try {
      const files = fs.readdirSync(this.logsDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));
      
      const servers = jsonFiles.map(file => {
        try {
          const filePath = path.join(this.logsDir, file);
          const context: ServerContext = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          
          return {
            serverId: context.serverId,
            translationsCount: context.translations.length,
            lastActivity: context.lastActivity
          };
        } catch (error) {
          console.error(`❌ Error leyendo servidor ${file}:`, error);
          return null;
        }
      }).filter(server => server !== null);

      console.log(`📋 Listando ${servers.length} servidores`);
      return servers as Array<{ serverId: string; translationsCount: number; lastActivity: string }>;

    } catch (error) {
      console.error(`❌ Error listando servidores:`, error);
      return [];
    }
  }

  /**
   * Elimina el historial de un servidor
   */
  public deleteServerHistory(serverId: string): boolean {
    try {
      const serverLogPath = path.join(this.logsDir, `${serverId}.json`);
      
      if (!fs.existsSync(serverLogPath)) {
        console.log(`⚠️ Servidor no existe: ${serverId}`);
        return false;
      }

      fs.unlinkSync(serverLogPath);
      console.log(`🗑️ Historial eliminado: ${serverId}`);
      return true;

    } catch (error) {
      console.error(`❌ Error eliminando historial:`, error);
      return false;
    }
  }

  /**
   * Obtiene estadísticas generales
   */
  public getStats(): { 
    totalServers: number;
    totalTranslations: number;
    totalErrors: number;
  } {
    try {
      const servers = this.listServers();
      let totalTranslations = 0;
      let totalErrors = 0;

      servers.forEach(server => {
        const history = this.getServerHistory(server.serverId);
        if (history) {
          totalTranslations += history.translations.filter(t => !t.error).length;
          totalErrors += history.translations.filter(t => t.error).length;
        }
      });

      return {
        totalServers: servers.length,
        totalTranslations,
        totalErrors
      };

    } catch (error) {
      console.error(`❌ Error obteniendo estadísticas:`, error);
      return { totalServers: 0, totalTranslations: 0, totalErrors: 0 };
    }
  }
}