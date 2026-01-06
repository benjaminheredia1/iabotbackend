// /src/context.ts
import fs from 'fs';
import path from 'path';

interface ServerContext {
  serverId: string;
  createdAt: string;
  lastActivity: string;
  metadata?: Record<string, any>;
}

export class Context {
  private contextsDir: string;
  private contextCache: Map<string, ServerContext>;

  constructor() {
    this.contextsDir = path.join(process.cwd(), 'data', 'contexts');
    this.contextCache = new Map();
    this.ensureDirectories();
    console.log('📂 Clase Context inicializada');
  }

  private ensureDirectories(): void {
    if (!fs.existsSync(this.contextsDir)) {
      fs.mkdirSync(this.contextsDir, { recursive: true });
      console.log(`📁 Directorio creado: ${this.contextsDir}`);
    }
  }

  /**
   * Verifica si existe el contexto para un serverId
   * Si no existe, lo crea con la estructura básica
   */
  public async verifyContext(serverId: string): Promise<string | null> {
    try {
      const contextPath = path.join(this.contextsDir, `${serverId}.json`);

      console.log(`🔍 Verificando contexto para: ${serverId}`);

      if (fs.existsSync(contextPath)) {
        const existingContext: ServerContext = JSON.parse(fs.readFileSync(contextPath, 'utf8'));
        
        this.contextCache.set(serverId, existingContext);
        console.log(`✅ Contexto existente encontrado y cargado para: ${serverId}`);
        return null;
      }

      console.log(`📝 Creando nuevo contexto para: ${serverId}`);
      
      const newContext: ServerContext = {
        serverId: serverId,
        createdAt: new Date().toISOString(),
        lastActivity: new Date().toISOString(),
        metadata: {}
      };

      fs.writeFileSync(contextPath, JSON.stringify(newContext, null, 2), 'utf8');
      this.contextCache.set(serverId, newContext);
      
      console.log(`✅ Contexto creado exitosamente: ${contextPath}`);

      return null;

    } catch (error) {
      const errorMessage = `Error verificando contexto: ${error}`;
      console.error(`❌ ${errorMessage}`);
      return errorMessage;
    }
  }

  /**
   * Obtiene el contexto de un servidor
   */
  public getContext(serverId: string): ServerContext | null {
    try {
      const contextPath = path.join(this.contextsDir, `${serverId}.json`);

      if (!fs.existsSync(contextPath)) {
        console.log(`❌ Contexto no encontrado: ${serverId}`);
        return null;
      }

      const context: ServerContext = JSON.parse(fs.readFileSync(contextPath, 'utf8'));
      console.log(`📖 Contexto consultado: ${serverId}`);
      return context;

    } catch (error) {
      console.error(`❌ Error consultando contexto:`, error);
      return null;
    }
  }

  /**
   * Actualiza la metadata de un servidor
   */
  public updateMetadata(serverId: string, metadata: Record<string, any>): boolean {
    try {
      const context = this.getContext(serverId);
      
      if (!context) {
        console.error(`❌ Contexto no encontrado para: ${serverId}`);
        return false;
      }

      context.metadata = { ...context.metadata, ...metadata };
      context.lastActivity = new Date().toISOString();

      const contextPath = path.join(this.contextsDir, `${serverId}.json`);
      fs.writeFileSync(contextPath, JSON.stringify(context, null, 2), 'utf8');
      this.contextCache.set(serverId, context);

      console.log(`✅ Metadata actualizada para: ${serverId}`);
      return true;

    } catch (error) {
      console.error(`❌ Error actualizando metadata:`, error);
      return false;
    }
  }

  /**
   * Elimina el contexto de un servidor
   */
  public deleteContext(serverId: string): boolean {
    try {
      const contextPath = path.join(this.contextsDir, `${serverId}.json`);

      if (!fs.existsSync(contextPath)) {
        console.log(`⚠️ Contexto no existe: ${serverId}`);
        return false;
      }

      fs.unlinkSync(contextPath);
      this.contextCache.delete(serverId);
      console.log(`🗑️ Contexto eliminado: ${serverId}`);
      return true;

    } catch (error) {
      console.error(`❌ Error eliminando contexto:`, error);
      return false;
    }
  }

  /**
   * Lista todos los contextos
   */
  public listContexts(): Array<{ serverId: string; createdAt: string; lastActivity: string }> {
    try {
      const files = fs.readdirSync(this.contextsDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));
      
      const contexts = jsonFiles.map(file => {
        try {
          const filePath = path.join(this.contextsDir, file);
          const context: ServerContext = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          
          return {
            serverId: context.serverId,
            createdAt: context.createdAt,
            lastActivity: context.lastActivity
          };
        } catch (error) {
          console.error(`❌ Error leyendo contexto ${file}:`, error);
          return null;
        }
      }).filter(ctx => ctx !== null);

      console.log(`📋 Listando ${contexts.length} contextos`);
      return contexts as Array<{ serverId: string; createdAt: string; lastActivity: string }>;

    } catch (error) {
      console.error(`❌ Error listando contextos:`, error);
      return [];
    }
  }
}