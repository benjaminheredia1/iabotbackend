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
 * Información necesaria para manejar el ejecutable de whisper.cpp
 * (más abajo se pasa a un helper que levanta el binario automáticamente).
 */
export interface WhisperRunnerConfig {
  binPath: string;
  modelPath: string;
  port: number;
  host: string;
  threads: number;
  autoStart: boolean;
  /**
   * Cualquier argumento extra que quieras pasar al binario (p.ej. "--no-gpu").
   */
  extraArgs?: string[];
}

/**
 * (Opcional) Si decides tipar los errores para manejarlos mejor en el frontend
 */
export interface WhisperError {
  message: string;
  code?: string;
  status?: number;
}