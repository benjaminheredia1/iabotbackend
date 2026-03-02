import { Request, Response } from 'express';
import { WhisperService } from '../../services/whisper';
import { logger } from '../../utils/logger';
import { NLP } from '../../core/nlp'; // <-- El cerebro
import { HistoryService } from '../../services/history.service'; // <-- La memoria
import { SocketService } from '../../services/socket.service';
import { TranscriptionRecord } from '../../types';

export class TranscriptionController {
  // Ya no necesitamos this.transcriptions = [] aquí, 
  // porque el HistoryService se encarga de la persistencia.

  constructor(
    private nlp: NLP,
    private whisper: WhisperService,
    private history: HistoryService,
    private socketService: SocketService
  ) {}

  public handleMultipart = async (req: Request, res: Response): Promise<void> => {
    if (!req.file) { res.status(400).json({ success: false, error: 'No se recibió archivo' }); return; }
    await this.processTranscription(req, res, req.file.buffer, req.file.size);
  };

  public handleBase64 = async (req: Request, res: Response): Promise<void> => {
    const { audio } = req.body;
    if (!audio) { res.status(400).json({ success: false, error: 'No se recibió audio base64' }); return; }
    
    const buffer = Buffer.from(audio.replace(/^data:audio\/\w+;base64,/, ''), 'base64');
    await this.processTranscription(req, res, buffer, buffer.length);
  };

  public handleRaw = async (req: Request, res: Response): Promise<void> => {
    if (!req.body || req.body.length === 0) {
      res.status(400).json({ success: false, error: 'Cuerpo binario vacío' });
      return;
    }
    await this.processTranscription(req, res, req.body, req.body.length);
  };

  /**
   * Lógica Central: Whisper -> NLP -> Sockets -> History
   */
  private async processTranscription(req: Request, res: Response, audioBuffer: Buffer, size: number): Promise<void> {
    const startTime = Date.now();
    const serverId = String(req.body.serverId || req.query.serverId || 'unknown');
    const phone = String(req.body.phone || '00000000'); // Vital para el contexto del NLP

    try {
      // 1. Transcribir audio (aceptamos parámetros opcionales desde la petición)
      const lang = String(req.body.language || req.query.language || '').trim() || undefined;
      const temp = req.body.temperature || req.body.temperatura || req.query.temperature || undefined;
      const text = await this.whisper.transcribe(audioBuffer, { language: lang, temperature: temp });
      const processingTime = Date.now() - startTime;

      if (!text) {
        this.history.saveError(serverId, 'Silencio detectado', size);
        res.json({ success: true, text: '', products: [] });
        return;
      }

      // 2. IDENTIFICAR PRODUCTOS (NLP) 🧠
      // Aquí conectamos el texto con el menú del restaurante
      // Usamos serverId o un key extraído para Orama
      const locationKey = req.body.locationKey || req.query.locationKey || 'latest';
      const products = await this.nlp.identifyProd(text, phone, locationKey);

      const record: TranscriptionRecord = {
        id: `txn_${Date.now()}`,
        serverId,
        timestamp: new Date(),
        duration: processingTime,
        text,
        status: 'success'
      };

      // 3. Persistencia y Tiempo Real
      this.history.saveTranslation(serverId, text, size, processingTime);
      this.socketService.emitNewTranscription(record);
      
      logger.success(`✅ [${serverId}] "${text.substring(0, 30)}..." | ${products.length} productos detectados.`);

      res.json({ success: true, ...record, products });

    } catch (error: any) {
      const duration = Date.now() - startTime;
      this.history.saveError(serverId, error.message, size);
      
      const errorRecord: TranscriptionRecord = {
        id: `err_${Date.now()}`,
        serverId,
        timestamp: new Date(),
        duration,
        text: '',
        status: 'error',
        error: error.message
      };

      this.socketService.emitError(errorRecord);
      logger.error(`❌ [${serverId}] Error:`, error);

      res.status(500).json({ success: false, ...errorRecord });
      return;
    }
  }

  // --- Endpoints de Consulta (Ahora delegan al HistoryService) ---

  public getStats = (_req: Request, res: Response) => {
    const stats = this.history.getGlobalStats();
    res.json({ success: true, stats });
  };

  public getServerHistory = (req: Request, res: Response): void => {
    const { serverId } = req.params;
    // Leemos el fichero asociado al servidor desde HistoryService
    try {
      const context = this.history.getServerContext(serverId);
      if (!context) { res.status(404).json({ success: false, error: 'Servidor no encontrado' }); return; }
      res.json({ success: true, context });
      return;
    } catch (err) {
      logger.error('❌ getServerHistory error', err);
      res.status(500).json({ success: false, error: 'No se pudo leer el historial del servidor' });
      return;
    }
  };

  /**
   * Elimina todo el historial (administrativo). Emite evento Socket para actualizar dashboards.
   */
  public clearHistory = (_req: Request, res: Response): void => {
    try {
      const deleted = this.history.clearAll();
      this.socketService.emitClear();
      res.json({ success: true, deleted });
      return;
    } catch (err) {
      logger.error('❌ clearHistory error', err);
      res.status(500).json({ success: false, error: 'Fallo al limpiar historial' });
      return;
    }
  };
}