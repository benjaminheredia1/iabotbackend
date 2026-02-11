// api.ts
import axios, { AxiosInstance, AxiosError } from 'axios';
import FormData from 'form-data';

interface WhisperResponse {
  text: string;
  [key: string]: any;
}

export class APIs {
  private whisperClient: AxiosInstance;
  private whisperUrl: string;
  private timeout: number;

  constructor() {
    this.whisperUrl = process.env.WHISPER_URL || 'http://localhost:8080';
    this.timeout = Number(process.env.WHISPER_TIMEOUT) || 60000; // 60 segundos default

    this.whisperClient = axios.create({
      baseURL: this.whisperUrl,
      timeout: this.timeout,
      headers: {
        'Accept': 'application/json'
      }
    });

    console.log(`🔧 API Whisper configurada: ${this.whisperUrl} (timeout: ${this.timeout}ms)`);
  }

  public async transcribeWithWhisper(audioBuffer: Buffer): Promise<string> {
    try {
      console.log(`📤 Enviando audio a Whisper (${audioBuffer.length} bytes)...`);

      // Validar buffer
      if (!audioBuffer || audioBuffer.length === 0) {
        throw new Error('Buffer de audio vacío');
      }

      // Construir request
      const formData = this.buildWhisperRequest(audioBuffer);

      // Realizar petición
      const startTime = Date.now();
      const response = await this.whisperClient.post<WhisperResponse>('/inference', formData, {
        headers: {
          ...formData.getHeaders()
        }
      });

      const duration = Date.now() - startTime;
      console.log(`📥 Respuesta de Whisper recibida en ${duration}ms`);

      // Parsear respuesta
      const transcribedText = this.parseWhisperResponse(response.data);

      if (!transcribedText || transcribedText.trim().length === 0) {
        console.warn('⚠️  Whisper retornó texto vacío');
        return '[Sin transcripción]';
      }

      console.log(`✅ Texto transcrito: "${transcribedText.substring(0, 100)}${transcribedText.length > 100 ? '...' : ''}"`);
      
      return transcribedText;

    } catch (error) {
      console.error('❌ Error en transcribeWithWhisper:', this.formatError(error));
      throw this.handleWhisperError(error);
    }
  }

  private buildWhisperRequest(audioBuffer: Buffer): FormData {
    const formData = new FormData();
    
    // Agregar el archivo de audio
    formData.append('file', audioBuffer, {
      filename: 'audio.wav',
      contentType: 'audio/wav'
    });

    // Parámetros opcionales de whisper.cpp
    // Puedes agregar más según tu configuración
    formData.append('temperature', '0.0');
    formData.append('temperature_inc', '0.2');
    formData.append('response_format', 'json');

    return formData;
  }

  private parseWhisperResponse(response: WhisperResponse | string): string {
    // Whisper.cpp generalmente retorna { text: "..." }
    if (typeof response !== 'string' && response && typeof response.text === 'string') {
      return response.text.trim();
    }

    // Si la respuesta tiene otro formato, intentar extraer el texto
    if (typeof response === 'string') {
      return response.trim();
    }

    console.warn('⚠️  Formato de respuesta inesperado:', response);
    return '';
  }

  private handleWhisperError(error: any): Error {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      if (axiosError.code === 'ECONNREFUSED') {
        return new Error(`No se pudo conectar al servidor Whisper en ${this.whisperUrl}. Verifica que esté corriendo.`);
      }

      if (axiosError.code === 'ETIMEDOUT' || axiosError.code === 'ECONNABORTED') {
        return new Error(`Timeout al comunicarse con Whisper (${this.timeout}ms). El audio podría ser muy largo.`);
      }

      if (axiosError.response) {
        const status = axiosError.response.status;
        const data = axiosError.response.data;
        return new Error(`Whisper respondió con error ${status}: ${JSON.stringify(data)}`);
      }

      return new Error(`Error de red al comunicarse con Whisper: ${axiosError.message}`);
    }

    if (error instanceof Error) {
      return error;
    }

    return new Error(`Error desconocido al transcribir: ${String(error)}`);
  }

  private formatError(error: any): string {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      return `[${axiosError.code}] ${axiosError.message}`;
    }
    
    if (error instanceof Error) {
      return error.message;
    }
    
    return String(error);
  }

  // Método auxiliar para verificar si el servicio está disponible
  public async checkWhisperHealth(): Promise<boolean> {
    try {
      await this.whisperClient.get('/health', { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}
