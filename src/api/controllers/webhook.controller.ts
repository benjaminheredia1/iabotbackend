import { Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { TotemLoginWebhookDto } from '../../types/webhook.types';
import { logger } from '../../utils/logger';
import { generateGbnf } from '../../utils/gbnf.generator';
import { OramaMenuService } from '../../services/orama.service';

export class WebhookController {
  private oramaService?: OramaMenuService;

  // Inyectamos el servicio opcional de Orama
  constructor(oramaService?: OramaMenuService) {
    this.oramaService = oramaService;
  }

  public handleTotemLogin = async (req: Request, res: Response): Promise<void> => {
    try {
      const payload: any = req.body; // Cambiado a 'any' para aceptar el menú completo

      // 1. Validar que el evento sea el correcto
      if (payload.event !== 'totem_login') {
        res.status(400).json({ error: 'Invalid event type' });
        return;
      }

      // Imprimir el JSON completo que llega para depuración
      console.log('\n=== PAYLOAD RECIBIDO DEL TOTEM ===');
      console.log(JSON.stringify(payload, null, 2));
      console.log('==================================\n');

      logger.info(`Received totem_login webhook for IMEI: ${payload.imei}, Location: ${payload.locationId}, Client: ${payload.clientId}`);

      // 2. Mandar a procesar el menú en segundo plano (asíncrono)
      // para no dejar la conexión HTTP colgada
      this.processTotemLoginAsync(payload);

      // 3. Retornar éxito inmediatamente
      res.status(200).json({ success: true });
    } catch (error) {
      logger.error('Error processing totem login webhook:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  private processTotemLoginAsync = async (payload: any): Promise<void> => {
    try {
      // Lógica asíncrona para procesar el login del tótem
      // Por ejemplo, buscar el menú en la base de datos y prepararlo
      logger.info(`Processing menu sync for location ${payload.locationId} in background...`);
      
      // Persistir los datos del menú recibidos del webhook en un archivo JSON local
      // Esto asegura que el menú esté disponible incluso sin conexión o al reiniciar el tótem
      const contextsDir = path.join(process.cwd(), 'data', 'contexts');
      
      // Crear el directorio si no existe
      if (!fs.existsSync(contextsDir)) {
        fs.mkdirSync(contextsDir, { recursive: true });
      }

      // Guardar el menú en un archivo JSON específico para esta ubicación o cliente
      const fileName = payload.clientId && payload.locationId 
        ? `menu_c${payload.clientId}_l${payload.locationId}.json` 
        : `menu_latest.json`;
      const menuFilePath = path.join(contextsDir, fileName);
      
      // Guardamos todo el payload para persistir el menú y sus datos
      fs.writeFileSync(menuFilePath, JSON.stringify(payload, null, 2), 'utf-8');
      logger.info(`Menú persistido correctamente en: ${menuFilePath}`);
      
      // Construir la gramática GBNF basada en los productos y guardarla a disco
      const gbnfString = generateGbnf(payload);
      const gbnfFileName = payload.clientId && payload.locationId 
        ? `menu_c${payload.clientId}_l${payload.locationId}.gbnf` 
        : `menu_latest.gbnf`;
      const gbnfFilePath = path.join(contextsDir, gbnfFileName);
      
      fs.writeFileSync(gbnfFilePath, gbnfString, 'utf-8');
      logger.info(`Reglas GBNF generadas y persistidas en: ${gbnfFilePath}`);
      
      // Si tenemos Orama indexando en caliente, lo actualizamos también
      if (this.oramaService) {
        const key = payload.clientId && payload.locationId 
          ? `c${payload.clientId}_l${payload.locationId}` 
          : 'latest';
        await this.oramaService.buildIndexForLocation(key, payload);
      }

      // TODO: Implementar la lógica real de sincronización de menú aquí
      // 1. Validar que el clientId y locationId existen en la base de datos de Whisper.
      // 2. Generar/Obtener el Menú correspondiente a esa ubicación y cliente.
      // 3. Sincronizar/Enviar el menú actualizado al tótem.
      
    } catch (error) {
      logger.error(`Failed to process totem login async for IMEI ${payload.imei}:`, error);
    }
  };
}
