// /src/services/whisper.ts
import axios, { AxiosInstance, AxiosError } from 'axios';
import FormData from 'form-data';
import { WhisperResponse, WhisperConfig } from '../types';
import { logger } from '../utils/logger';

export class WhisperService {
  private readonly client: AxiosInstance;
  private readonly config: WhisperConfig;

  constructor(config: WhisperConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout,
      headers: { 'Accept': 'application/json' }
    });

    logger.info(`🔧 WhisperService vinculado a: ${config.baseUrl}`);
  }

  /**
   * Método principal: Envía el buffer de audio al motor Whisper.
   */
  public async transcribe(audioBuffer: Buffer): Promise<string> {
    this.validateBuffer(audioBuffer);

    try {
      const formData = this.buildFormData(audioBuffer);
      
      // Enviamos a /inference (asegúrate que tu contenedor Whisper use este endpoint)
      const { data } = await this.client.post<WhisperResponse>('/inference', formData, {
        headers: formData.getHeaders()
      });

      return this.parseResponse(data);
    } catch (error) {
      const handledError = this.handleError(error);
      logger.error(`❌ [Whisper] Fallo en transcripción: ${handledError.message}`);
      throw handledError;
    }
  }

  /**
   * Valida la integridad del audio antes de enviarlo.
   */
  private validateBuffer(buffer: Buffer): void {
    if (!buffer || buffer.length === 0) {
      throw new Error('El buffer de audio está vacío o es inválido.');
    }
  }

  /**
   * Construye el cuerpo multipart/form-data.
   */
  private buildFormData(buffer: Buffer): FormData {
    const form = new FormData();
    form.append('file', buffer, {
      filename: 'audio.wav',
      contentType: 'audio/wav'
    });
    
    // Parámetros de precisión
    form.append('temperature', '0.0'); // 0.0 es más preciso, valores altos son más "creativos"
    form.append('response_format', 'json');
    
    // Si necesitas forzar el idioma español, descomenta esta línea:
    // form.append('language', 'es'); 

    return form;
  }

  /**
   * Limpia y valida la respuesta del motor.
   */
  private parseResponse(response: WhisperResponse): string {
    const text = response?.text?.trim();
    
    if (!text || text === '') {
      logger.warn('⚠️ Whisper completó la tarea pero no detectó ninguna palabra.');
      return ''; // Devolvemos vacío para que el NLP sepa que no hay comando
    }

    return text;
  }

  /**
   * Centraliza los errores de red y de API.
   */
  private handleError(error: unknown): Error {
    if (axios.isAxiosError(error)) {
      const err = error as AxiosError;
      
      if (err.code === 'ECONNREFUSED') 
        return new Error(`Servicio Offline: No se pudo conectar con Whisper en ${this.config.baseUrl}`);
      
      if (err.code === 'ETIMEDOUT') 
        return new Error('Servicio Lento: El servidor Whisper tardó demasiado en responder.');

      const status = err.response?.status;
      const message = err.message;
      return new Error(`Error de API Whisper (${status || 'Axios'}): ${message}`);
    }

    return error instanceof Error ? error : new Error(String(error));
  }

  /**
   * Verifica la salud del servicio (Health Check).
   */
  public async checkHealth(): Promise<boolean> {
    try {
      // Algunos motores usan / o /health
      await this.client.get('/', { timeout: 3000 });
      return true;
    } catch (error) {
      logger.warn('⚠️ El servicio Whisper no responde al Health Check.');
      return false;
    }
  }
}