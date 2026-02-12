// /src/server.ts
import express, { Express, Request, Response } from 'express';
import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import { APIs } from './api';
import { Logger } from './logger';
import { Context } from './context';
import path from 'path';
import multer from 'multer';

interface TranscriptionRecord {
  id: string;
  serverId: string;
  timestamp: Date;
  duration?: number;
  text: string;
  status: 'success' | 'error';
  error?: string;
}

export class MainServer {
  private app: Express;
  private httpServer: HTTPServer | null = null;
  private io: SocketIOServer | null = null;
  private apis: APIs;
  private logger: Logger;
  private context: Context;
  private transcriptions: TranscriptionRecord[] = [];
  private upload: multer.Multer;

  constructor(apisInstance: APIs) {
    this.app = express();
    this.apis = apisInstance;
    this.logger = new Logger();
    this.context = new Context();
    
    // Configuración de multer para manejo de archivos
    this.upload = multer({
      storage: multer.memoryStorage(),
      limits: {
        fileSize: 50 * 1024 * 1024 // 50MB máximo
      }
    });
    
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    // CORS
    this.app.use(cors({
      origin: '*',
      methods: ['GET', 'POST'],
      credentials: true
    }));

    // Body parsers
    this.app.use(express.json({ limit: '50mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));

    // Logging middleware
    this.app.use((req, _res, next) => {
      console.log(`📥 ${req.method} ${req.path} - ${new Date().toISOString()}`);
      next();
    });

    // Servir archivos estáticos
    this.app.use(express.static(path.join(__dirname, 'public')));
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (_req: Request, res: Response) => {
      res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        transcriptionsCount: this.transcriptions.length
      });
    });

    // Endpoint principal para recibir audio
    this.app.post('/transcribe', this.upload.single('file'), async (req: Request, res: Response) => {
      await this.receiveAudio(req, res);
    });
    
    // También acepta cualquier tipo si no especifican el content-type
    this.app.post('/transcribe/raw', express.raw({ type: '*/*', limit: '50mb' }), async (req: Request, res: Response) => {
      await this.receiveAudio(req, res);
    });

    // Endpoint alternativo para audio en base64
    this.app.post('/transcribe/base64', async (req: Request, res: Response) => {
      await this.receiveAudioBase64(req, res);
    });

    // Obtener todas las transcripciones
    this.app.get('/transcriptions', (_req: Request, res: Response) => {
      res.json({
        success: true,
        count: this.transcriptions.length,
        transcriptions: this.transcriptions
      });
    });

    // Limpiar historial
    this.app.delete('/transcriptions', (_req: Request, res: Response) => {
      this.transcriptions = [];
      
      // Notificar a todos los clientes
      if (this.io) {
        this.io.emit('transcriptions:cleared');
      }
      
      res.json({
        success: true,
        message: 'Historial limpiado'
      });
    });

    // Obtener historial de un servidor
    this.app.get('/server/:serverId/history', (req: Request, res: Response) => {
      const { serverId } = req.params;
      const history = this.logger.getServerHistory(serverId);
      
      if (!history) {
        res.status(404).json({
          success: false,
          error: 'Servidor no encontrado'
        });
        return;
      }

      res.json({
        success: true,
        history
      });
    });

    // Listar todos los servidores
    this.app.get('/servers', (_req: Request, res: Response) => {
      const servers = this.logger.listServers();
      res.json({
        success: true,
        servers
      });
    });

    // Estadísticas globales
    this.app.get('/stats', (_req: Request, res: Response) => {
      const stats = this.logger.getStats();
      res.json({
        success: true,
        stats
      });
    });

    // Dashboard
    this.app.get('/dashboard', (_req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, '../public', 'dashboard.html'));
    });

    // 404 handler
    this.app.use((_req: Request, res: Response) => {
      res.status(404).json({
        success: false,
        error: 'Endpoint no encontrado'
      });
    });
  }
  
  private async receiveAudio(req: Request, res: Response): Promise<void> {
    const startTime = Date.now();
    const transcriptionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      // Obtener serverId del body o query
      const serverId = req.body.serverId || req.query.serverId || 'unknown';
      console.log(`🎤 Procesando audio - ID: ${transcriptionId}, Server: ${serverId}`);

      // Verificar contexto
      await this.context.verifyContext(serverId as string);

      // Validar que se recibió el archivo
      if (!req.file) {
        res.status(400).json({
          success: false,
          error: 'No se recibió ningún archivo de audio'
        });
        return;
      }

      const audioBuffer = req.file.buffer;
      console.log(`📦 Audio recibido: ${audioBuffer.length} bytes, tipo: ${req.file.mimetype}`);

      // 🔍 DEBUG: Verificar header
      const header = audioBuffer.slice(0, 12).toString('hex');
      const headerAscii = audioBuffer.slice(0, 4).toString('ascii');
      console.log(`🔍 Header hex: ${header}`);
      console.log(`🔍 Header ascii: ${headerAscii}`);
      console.log(`🔍 ¿Es WAV válido? ${headerAscii === 'RIFF'}`);

      // 🔍 DEBUG: Guardar para inspección
      const debugPath = `/tmp/debug_${transcriptionId}.wav`;
      require('fs').writeFileSync(debugPath, audioBuffer);
      console.log(`🔍 Audio guardado en: ${debugPath}`);

      // Llamar al servicio de whisper
      const transcriptionText = await this.apis.transcribeWithWhisper(audioBuffer);
      
      const duration = Date.now() - startTime;
      console.log(`✅ Transcripción completada en ${duration}ms`);

      // Guardar en logger
      this.logger.saveTranslation(
        serverId as string,
        transcriptionText,
        audioBuffer.length,
        duration
      );

      const record: TranscriptionRecord = {
        id: transcriptionId,
        serverId: serverId as string,
        timestamp: new Date(),
        duration,
        text: transcriptionText,
        status: 'success'
      };
      
      this.transcriptions.unshift(record);
      
      if (this.transcriptions.length > 100) {
        this.transcriptions = this.transcriptions.slice(0, 100);
      }

      if (this.io) {
        this.io.emit('transcription:new', record);
      }

      res.json({
        success: true,
        id: transcriptionId,
        serverId: serverId,
        text: transcriptionText,
        duration,
        timestamp: record.timestamp
      });

    } catch (error: any) {
      const duration = Date.now() - startTime;
      const serverId = req.body.serverId || req.query.serverId || 'unknown';
      console.error(`❌ Error en transcripción (${transcriptionId}):`, error.message);

      // Guardar error en logger
      this.logger.saveError(
        serverId as string,
        error.message,
        req.file?.buffer.length,
        duration
      );

      const errorRecord: TranscriptionRecord = {
        id: transcriptionId,
        serverId: serverId as string,
        timestamp: new Date(),
        duration,
        text: '',
        status: 'error',
        error: error.message
      };
      
      this.transcriptions.unshift(errorRecord);

      if (this.io) {
        this.io.emit('transcription:error', errorRecord);
      }

      res.status(500).json({
        success: false,
        id: transcriptionId,
        serverId: serverId,
        error: error.message,
        duration
      });
    }
  }

  private async receiveAudioBase64(req: Request, res: Response): Promise<void> {
    const startTime = Date.now();
    const transcriptionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      const serverId = req.body.serverId || req.query.serverId || 'unknown';
      console.log(`🎤 Procesando audio base64 - ID: ${transcriptionId}, Server: ${serverId}`);

      // Verificar contexto
      await this.context.verifyContext(serverId as string);

      const { audio } = req.body;

      if (!audio) {
        res.status(400).json({
          success: false,
          error: 'No se recibió el campo "audio" en el body'
        });
        return;
      }

      // Convertir base64 a buffer
      const base64Data = audio.replace(/^data:audio\/\w+;base64,/, '');
      const audioBuffer = Buffer.from(base64Data, 'base64');
      
      console.log(`📦 Audio base64 convertido: ${audioBuffer.length} bytes`);

      // Llamar al servicio de whisper
      const transcriptionText = await this.apis.transcribeWithWhisper(audioBuffer);
      
      const duration = Date.now() - startTime;
      console.log(`✅ Transcripción completada en ${duration}ms`);

      // Guardar en logger
      this.logger.saveTranslation(
        serverId as string,
        transcriptionText,
        audioBuffer.length,
        duration
      );

      // Guardar registro
      const record: TranscriptionRecord = {
        id: transcriptionId,
        serverId: serverId as string,
        timestamp: new Date(),
        duration,
        text: transcriptionText,
        status: 'success'
      };
      
      this.transcriptions.unshift(record);
      
      if (this.transcriptions.length > 100) {
        this.transcriptions = this.transcriptions.slice(0, 100);
      }

      // Emitir evento por socket
      if (this.io) {
        this.io.emit('transcription:new', record);
      }

      // Responder al cliente
      res.json({
        success: true,
        id: transcriptionId,
        serverId: serverId,
        text: transcriptionText,
        duration,
        timestamp: record.timestamp
      });

    } catch (error: any) {
      const duration = Date.now() - startTime;
      const serverId = req.body.serverId || req.query.serverId || 'unknown';
      console.error(`❌ Error en transcripción base64 (${transcriptionId}):`, error.message);

      // Guardar error en logger
      this.logger.saveError(
        serverId as string,
        error.message,
        undefined,
        duration
      );

      const errorRecord: TranscriptionRecord = {
        id: transcriptionId,
        serverId: serverId as string,
        timestamp: new Date(),
        duration,
        text: '',
        status: 'error',
        error: error.message
      };
      
      this.transcriptions.unshift(errorRecord);

      if (this.io) {
        this.io.emit('transcription:error', errorRecord);
      }

      res.status(500).json({
        success: false,
        id: transcriptionId,
        serverId: serverId,
        error: error.message,
        duration
      });
    }
  }

  private setupSockets(): void {
    if (!this.httpServer) {
      console.error('❌ No se puede configurar sockets sin servidor HTTP');
      return;
    }

    this.io = new SocketIOServer(this.httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    });

    this.io.on('connection', (socket) => {
      console.log(`🔌 Cliente conectado: ${socket.id}`);

      // Enviar historial al conectarse
      socket.emit('transcriptions:history', {
        transcriptions: this.transcriptions,
        count: this.transcriptions.length
      });

      socket.on('disconnect', () => {
        console.log(`🔌 Cliente desconectado: ${socket.id}`);
      });

      // Solicitar historial manualmente
      socket.on('transcriptions:request', () => {
        socket.emit('transcriptions:history', {
          transcriptions: this.transcriptions,
          count: this.transcriptions.length
        });
      });
    });

    console.log('✅ WebSockets configurados correctamente');
  }

  public async start(port: number): Promise<void> {
    return new Promise((resolve) => {
      this.httpServer = this.app.listen(port, () => {
        console.log(`🌐 Servidor HTTP escuchando en puerto ${port}`);
        this.setupSockets();
        resolve();
      });
    });
  }

  public async stop(): Promise<void> {
    console.log('🛑 Cerrando servidor...');
    
    if (this.io) {
      this.io.close();
      console.log('✅ WebSockets cerrados');
    }
    
    if (this.httpServer) {
      return new Promise((resolve) => {
        this.httpServer!.close(() => {
          console.log('✅ Servidor HTTP cerrado');
          resolve();
        });
      });
    }
  }
}