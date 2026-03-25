import { Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { WhisperService } from '../../services/whisper';
import { logger } from '../../utils/logger';
import { NLP } from '../../core/nlp'; // <-- El cerebro
import { HistoryService } from '../../services/history.service'; // <-- La memoria
import { SocketService } from '../../services/socket.service';
import { PiperService } from '../../services/piper.service';
import { TranscriptionRecord } from '../../types';

export class TranscriptionController {
  // Ya no necesitamos this.transcriptions = [] aquí, 
  // porque el HistoryService se encarga de la persistencia.

  constructor(
    private nlp: NLP,
    private whisper: WhisperService,
    private history: HistoryService,
    private socketService: SocketService,
    private piperService?: PiperService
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
      // 1. Transcribir audio (aceptamos parámetros opcionales desde la petición, español por defecto)
      const lang = String(req.body.language || req.query.language || 'es').trim() || undefined;
      const temp = req.body.temperature || req.body.temperatura || req.query.temperature || undefined;
      const locationKey = req.body.locationKey || req.query.locationKey || 'latest';
      
// Magia Contextual Dinámica: Buscar el archivo JSON y usarlo de diccionario local
    let localPrompt = "hamburguesa, papas, refresco, bebida"; // fallback
    try {
      const contextsDir = path.join(process.cwd(), 'data', 'contexts');
      // Buscar el archivo temporal JSON de ESTE local
      const jsonPath = path.join(contextsDir, `menu_${locationKey}.json`);
      
      // Fallback: si no existe menu_latest.json, usar el primer menu_*.json disponible
      let resolvedJsonPath = jsonPath;
      if (!fs.existsSync(resolvedJsonPath)) {
          const files = fs.readdirSync(contextsDir).filter(f => f.startsWith('menu_') && f.endsWith('.json'));
          if (files.length > 0) resolvedJsonPath = path.join(contextsDir, files[0]);
      }

      if (fs.existsSync(resolvedJsonPath)) {
          const rawJson = fs.readFileSync(resolvedJsonPath, 'utf-8');
          const menuData = JSON.parse(rawJson);
          const keywords: string[] = [];

          // Mismo parser multi-formato que usa Orama
          let categoriesToScan: any[] = [];
          if (Array.isArray(menuData.categories)) {
              categoriesToScan = menuData.categories;
          } else if (Array.isArray(menuData.menu)) {
              categoriesToScan = menuData.menu;
          } else if (menuData.menu && Array.isArray(menuData.menu.categories)) {
              categoriesToScan = menuData.menu.categories;
          }

          for (const cat of categoriesToScan) {
              if (Array.isArray(cat.products)) {
                  for (const prod of cat.products) {
                      if (prod.name) keywords.push(prod.name.toLowerCase());
                      const toppings = prod.toppings || [];
                      for (const top of toppings) {
                          const subItems = top.subToppings || top.subtoppings || top.options || [];
                          if (subItems.length > 0) {
                              for (const sub of subItems) { if (sub.name) keywords.push(sub.name.toLowerCase()); }
                          } else if (top.name) {
                              keywords.push(top.name.toLowerCase());
                          }
                      }
                  }
              }
          }

          if (keywords.length > 0) {
              localPrompt = [...new Set(keywords)].join(', ');
              const fname = path.basename(resolvedJsonPath);
              logger.debug(`[Whisper] initial_prompt cargado desde ${fname}: ${localPrompt.slice(0, 80)}...`);
          }
      }
    } catch (e) {
        logger.warn(`No se pudo cargar el diccionario contexto JSON para ${locationKey}`);
      }

      const text = await this.whisper.transcribe(audioBuffer, { 
        language: lang, 
        temperature: temp,
        prompt: localPrompt
      });
      const processingTime = Date.now() - startTime;

      if (!text) {
        this.history.saveError(serverId, 'Silencio detectado', size);
        res.json({ success: true, text: '', products: [] });
        return;
      }

      // 2. IDENTIFICAR PRODUCTOS (NLP) 🧠
      // Aquí conectamos el texto con el menú del restaurante
      // Usamos serverId o un key extraído para Orama
      const products = await this.nlp.identifyProd(text, phone, locationKey);

      // --- Mapeo al nuevo formato solicitado ---
      const textLower = text.toLowerCase();
      let action: "add" | "remove" | "confirm" | "cancel" | "show_cart" | "hide_cart" = "add";

      const hasWipeIntent = products.some(p => p.type === 'wipe' || p.type === 'negative');
      const hasCancelIntent = products.some(p => p.type === 'cancelorder');
      const hasConfirmIntent = products.some(p => p.type === 'sendorder');

      // Orden de prioridad: Carrito UI > Cancelar > Confirmar > Remover > Agregar

      if (/\b(mostrar|ver|quiero ver|mu[eé]strame|ense[ñn]ame|revisa|chequea|dime)\b.*\b(carrito|pedido|orden|carro)\b/.test(textLower) ||
          /\bmi (carrito|pedido|orden)\b/.test(textLower) ||
          /\bqu[eé] (hay en|tengo en)\b.*\b(carrito|pedido)\b/.test(textLower)) {
        action = "show_cart";
      } else if (/\b(cerrar|esconder|ocultar|ya no quiero ver|cierra|oculta|esconde)\b.*\b(carrito|pedido|orden)\b/.test(textLower)) {
        action = "hide_cart";
      } else if (/\b(cancelar|abortar|nada|no quiero nada|limpiar carrito|limpia el carrito|vaciar|vac[ií]a el carrito|borrar todo|empezar de nuevo|comenzar de nuevo|quitar todo)\b/.test(textLower) || hasCancelIntent) {
        action = "cancel";
      } else if (/\b(confirmar|listo|pagar|terminar|finalizar|enviar|enviar pedido|confirmo mi pedido|ya con eso|eso es todo|hacer el pedido|procesar pedido|finalizar pedido)\b/.test(textLower) || hasConfirmIntent) {
        action = "confirm";
      } else if (/\b(quitar|quita|q[ií]tame|quitame|eliminar|elimina|sacar|saca|borrar|borra|remover|remueve|bota|retira|descarta|menos|no quiero|ya no quiero|no quiero m[áa]s|no me pongas)\b/.test(textLower) || hasWipeIntent) {
        action = "remove";
      }

      const items: any[] = [];
      let currentItem: any = null;

      for (const p of products) {
        if (p.type === 'product' || !p.type) {
          currentItem = {
            id: `prod_${Math.floor(Math.random()*1000)}`, // ID opcional provisorio
            name: p.productName,
            quantity: p.count || 1,
            modifications: []
          };
          items.push(currentItem);
        } else if ((p.type === 'topping' || p.type === 'enum' || p.type === 'specification') && currentItem) {
          currentItem.modifications.push(p.productName);
        }
      }

      let message = "";
      if (action === "add") {
        if (items.length > 0) {
          const desc = items.map(i => `${i.quantity} ${i.name}${i.modifications.length ? ' con ' + i.modifications.join(', ') : ''}`).join(' y ');
          message = `Entendido, agrego ${desc} al carrito.`;
        } else {
          message = "No entendí qué producto deseas agregar.";
        }
      } else if (action === "remove") {
        if (items.length > 0) {
          const desc = items.map(i => `${i.quantity} ${i.name}`).join(' y ');
          message = `Entendido, quito ${desc} del carrito.`;
        } else {
          message = "Entendido, quitaré todos los productos de tu carrito.";
        }
      } else if (action === "confirm") {
        message = "Perfecto, tu pedido ha sido confirmado.";
      } else if (action === "cancel") {
        message = "Entendido, pedido cancelado.";
      } else if (action === "show_cart") {
        message = "Aquí tienes tu carrito.";
      } else if (action === "hide_cart") {
        message = "Carrito cerrado.";
      }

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
      
      // 4. Generar Audio TTS de la respuesta
      let audioBase64 = null;
      if (this.piperService && message) {
        try {
          audioBase64 = await this.piperService.generateAudioBase64(message);
        } catch (e: any) {
          logger.warn(`No se pudo generar TTS con Piper: ${e.message}`);
        }
      }

      const responsePayload = { action, items, message, audio: audioBase64 };
      logger.info(`📤 Payload JSON enviado a Flutter: \n${JSON.stringify({ ...responsePayload, audio: audioBase64 ? '<base64_audio_data>' : null }, null, 2)}`);
      
      res.json(responsePayload);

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

  // ─── Saludo / Despedida ────────────────────────────────────────────────────

  public handleGreeting = async (_req: Request, res: Response): Promise<void> => {
    const hour = new Date().getHours();

    const morningGreetings = [
      '¡Buenos días! Bienvenido, ¿en qué te puedo ayudar hoy?',
      '¡Buenos días! Es un placer atenderte, ¿qué vas a querer?',
      '¡Buenas, buen día! Estoy listo para tomar tu pedido.',
      '¡Hola! ¡Buenos días! ¿Qué te apetece hoy?',
      '¡Buen día! Cuéntame, ¿en qué te puedo ayudar?',
    ];
    const afternoonGreetings = [
      '¡Buenas tardes! Bienvenido, ¿en qué te puedo ayudar?',
      '¡Buenas tardes! ¿Qué vas a querer hoy?',
      '¡Hola, buenas tardes! Estoy listo para atenderte.',
      '¡Buenas! ¿Te puedo ayudar con algo?',
      '¡Buenas tardes! Cuéntame tu pedido cuando quieras.',
    ];
    const eveningGreetings = [
      '¡Buenas noches! Bienvenido, ¿en qué te puedo ayudar?',
      '¡Buenas noches! ¿Qué deseas esta noche?',
      '¡Hola, buenas noches! ¿En qué te puedo ayudar?',
      '¡Buenas noches! Con gusto tomo tu pedido.',
      '¡Buenas! ¿Qué te apetece esta noche?',
    ];

    let pool: string[];
    if (hour >= 5 && hour < 12)       pool = morningGreetings;
    else if (hour >= 12 && hour < 20) pool = afternoonGreetings;
    else                               pool = eveningGreetings;

    const greeting = pool[Math.floor(Math.random() * pool.length)];

    let audio: string | null = null;
    if (this.piperService) {
      try { audio = await this.piperService.generateAudioBase64(greeting); }
      catch (e: any) { logger.warn(`No se pudo generar TTS de saludo: ${e.message}`); }
    }
    logger.info(`👋 Saludo generado: "${greeting}"`);
    res.json({ message: greeting, audio });
  };

  public handleFarewell = async (_req: Request, res: Response): Promise<void> => {
    const farewells = [
      '¡Hasta luego! Fue un placer atenderte.',
      '¡Nos vemos pronto! Que tengas un excelente día.',
      '¡Chau! Espero haberte ayudado. ¡Vuelve pronto!',
      '¡Hasta la próxima! Fue un gusto.',
      '¡Adiós! Que disfrutes tu pedido.',
    ];

    const farewell = farewells[Math.floor(Math.random() * farewells.length)];

    let audio: string | null = null;
    if (this.piperService) {
      try { audio = await this.piperService.generateAudioBase64(farewell); }
      catch (e: any) { logger.warn(`No se pudo generar TTS de despedida: ${e.message}`); }
    }
    logger.info(`👋 Despedida generada: "${farewell}"`);
    res.json({ message: farewell, audio });
  };
}