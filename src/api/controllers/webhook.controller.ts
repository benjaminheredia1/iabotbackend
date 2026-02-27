import { Request, Response } from 'express';
import { TotemLoginWebhookDto } from '../../types/webhook.types';
import { logger } from '../../utils/logger';

export class WebhookController {
  constructor() {}

  public handleTotemLogin = async (req: Request, res: Response): Promise<void> => {
    try {
      const payload: TotemLoginWebhookDto = req.body;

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

  private processTotemLoginAsync = async (payload: TotemLoginWebhookDto): Promise<void> => {
    try {
      // Lógica asíncrona para procesar el login del tótem
      // Por ejemplo, buscar el menú en la base de datos y prepararlo
      logger.info(`Processing menu sync for location ${payload.locationId} in background...`);
      
      // TODO: Implementar la lógica real de sincronización de menú aquí
      // 1. Validar que el clientId y locationId existen en la base de datos de Whisper.
      // 2. Generar/Obtener el Menú correspondiente a esa ubicación y cliente.
      // 3. Sincronizar/Enviar el menú actualizado al tótem.
      
    } catch (error) {
      logger.error(`Failed to process totem login async for IMEI ${payload.imei}:`, error);
    }
  };
}
