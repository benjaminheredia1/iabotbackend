// /src/api/routes.ts
import { Router } from 'express';
import multer from 'multer';
import express from 'express';
import { logger } from '../utils/logger';

// Importación de Controladores y Servicios
import { TranscriptionController } from './controllers/transcription.controller';
import { WebhookController } from './controllers/webhook.controller';
import { WhisperService } from '../services/whisper';
import { SocketService } from '../services/socket.service';
import { HistoryService } from '../services/history.service';
import { OramaMenuService } from '../services/orama.service';
import { PiperService } from '../services/piper.service';
import { NLP } from '../core/nlp';

/**
 * Fabrica el enrutador de la API inyectando todas las dependencias necesarias.
 */
export const createApiRouter = (
  nlp: NLP,
  whisper: WhisperService,
  history: HistoryService,
  socket: SocketService,
  orama?: OramaMenuService,
  piper?: PiperService
): Router => {
  const router = Router();

  // Inyectamos las 5 dependencias en el controlador
  const controller = new TranscriptionController(nlp, whisper, history, socket, piper);
  
  // Inyectamos Orama en el webhook
  const webhookController = new WebhookController(orama);

  // Configuración de Multer para archivos (Multipart)
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 } // Límite de 50MB
  });

  // --- RUTAS DE PROCESAMIENTO ---

  // 1. Vía Multer (FormData con campo 'file')
  router.post('/transcribe', upload.single('file'), controller.handleMultipart);

  // 2. Vía Base64 (JSON { "audio": "..." })
  router.post('/transcribe/base64', express.json({ limit: '50mb' }), controller.handleBase64);

  // 3. Vía Binario Puro (Body raw)
  router.post('/transcribe/raw', express.raw({ type: '*/*', limit: '50mb' }), controller.handleRaw);


  // --- RUTA DE TTS DIRECTO ---

  // Sintetizar texto a audio sin pasar por Whisper
  router.post('/speak', express.json(), async (req, res) => {
    const { text } = req.body as { text?: string };
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'text is required' });
    }
    try {
      const audio = piper ? await piper.generateAudioBase64(text.trim()) : '';
      return res.json({ audio });
    } catch (err) {
      logger.error(`Error en /speak: ${err}`);
      return res.status(500).json({ error: 'TTS generation failed' });
    }
  });


  // --- RUTAS DE WEBHOOKS ---

  // Webhook para login de tótem
  router.post('/webhooks/totem-login', webhookController.handleTotemLogin);


  // --- RUTAS DE GESTIÓN E HISTORIAL ---

  // Obtener estadísticas globales del sistema
  router.get('/stats', controller.getStats);

  // Obtener historial de un servidor/dispositivo específico
  router.get('/server/:serverId/history', controller.getServerHistory);

  // Saludo contextual por hora del día
  router.get('/greeting', controller.handleGreeting);

  // Despedida fija
  router.get('/farewell', controller.handleFarewell);

  // Listar todos los servidores que han enviado audios
  // router.get('/servers', controller.getServers); // Activa esto cuando implementes getServers en el controlador

  // Limpiar historial general (Uso administrativo)
  router.delete('/transcriptions', controller.clearHistory);

  return router;
};