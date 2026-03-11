import express, { Application } from 'express';
import { Server as HTTPServer } from 'http';
import path from 'path';
import cors from 'cors';
import { WhisperService } from './services/whisper';
import { SocketService } from './services/socket.service';
import { HistoryService } from './services/history.service';
import { NLP } from './core/nlp';
import { logger } from './utils/logger';
import { createApiRouter } from './api/routes';
import { OramaMenuService } from './services/orama.service';
import { PiperService } from './services/piper.service';

export class MainServer {
  private app: Application;
  private httpServer?: HTTPServer;
  private socketService: SocketService;
  private whisperService: WhisperService;
  private historyService?: HistoryService;
  private oramaService: OramaMenuService;
  private piperService: PiperService;
  private nlp?: NLP;

  constructor(nlp: NLP, whisperService: WhisperService, historyService: HistoryService, socketService?: SocketService) {
    this.app = express();
    this.whisperService = whisperService;
    this.historyService = historyService;
    this.nlp = nlp;
    this.socketService = socketService ?? new SocketService(); // Usa el provisto o crea uno nuevo
    this.oramaService = new OramaMenuService();
    this.piperService = new PiperService();

    this.setupMiddleware();
    this.setupRoutes();
    this.setupStaticFiles();
  }

  private setupMiddleware(): void {
    // Configuración de seguridad y parsers
    this.app.use(cors({ origin: '*', methods: ['GET', 'POST'] }));
    this.app.use(express.json({ limit: '50mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));
    
    // Middleware de logging para peticiones HTTP
    this.app.use((req, _res, next) => {
      logger.info(`📥 ${req.method} ${req.path}`);
      next();
    });
  }

  private setupStaticFiles(): void {
    // Servimos archivos estáticos (JS/CSS del dashboard)
    const publicPath = path.join(__dirname, '../public');
    this.app.use(express.static(publicPath));
    
    // Ruta directa para entrar al dashboard
    this.app.get('/dashboard', (_req, res) => {
      res.sendFile(path.join(publicPath, 'dashboard.html'));
    });

    // Evitar 404 por favicon en consola del navegador
    this.app.get('/favicon.ico', (_req, res) => res.sendStatus(204));
  }

  private setupRoutes(): void {
    // Pasamos las dependencias necesarias a las rutas (NLP, Whisper, History, Socket)
    if (!this.nlp || !this.historyService) {
      throw new Error('MainServer: faltan dependencias (nlp | historyService) para configurar rutas');
    }

    // Rutas principales (mount en /api)
    const apiRouter = createApiRouter(
      this.nlp, 
      this.whisperService, 
      this.historyService, 
      this.socketService, 
      this.oramaService, 
      this.piperService
    );
    this.app.use('/api', apiRouter);

    // Alias por compatibilidad: exponer endpoints clave también en la raíz
    // así `POST /transcribe` funciona como `/api/transcribe`.
    this.app.use('/', apiRouter);
  }

  public async start(port: number): Promise<void> {
    return new Promise((resolve) => {
      this.httpServer = this.app.listen(port, () => {
        // Una vez que el servidor HTTP está vivo, vinculamos Socket.io
        if (this.httpServer) {
          // Pasamos HistoryService para que SocketService pueda servir historial y responder a peticiones del dashboard
          this.socketService.initialize(this.httpServer, this.historyService);
        }
        resolve();
      });
    });
  }

  public async stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.httpServer) {
        this.httpServer.close(() => {
          logger.info('🛑 Servidor HTTP y WebSockets detenidos.');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}