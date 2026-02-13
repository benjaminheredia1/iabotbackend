/**
 * Estructura de la respuesta que devuelve el servidor de Whisper
 */
export interface WhisperResponse {
  text: string;
  // Permite campos adicionales que pueda enviar whisper.cpp o implementaciones custom
  [key: string]: any;
}

/**
 * Configuración necesaria para inicializar el cliente de Whisper
 */
export interface WhisperConfig {
  baseUrl: string;
  timeout: number;
}

/**
 * (Opcional) Si decides tipar los errores para manejarlos mejor en el frontend
 */
export interface WhisperError {
  message: string;
  code?: string;
  status?: number;
}