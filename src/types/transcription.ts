// /src/types/transcription.ts

/**
 * Estados posibles de una operación de transcripción
 */
export type TranscriptionStatus = 'success' | 'error';

/**
 * Registro completo de una transcripción procesada
 */
export interface TranscriptionRecord {
  id: string;
  serverId: string;
  timestamp: Date;
  duration?: number;
  text: string;
  status: TranscriptionStatus;
  error?: string;
}

/**
 * Interfaz para las respuestas de estadísticas y listados
 */
export interface TranscriptionHistoryResponse {
  success: boolean;
  count: number;
  transcriptions: TranscriptionRecord[];
}

/**
 * Log interno usado por el servicio de historial (history.service)
 */
export interface TranslationLog {
  id: string;
  timestamp: string;
  audioReceived: boolean;
  audioSize?: number;
  transcription?: string;
  error?: string;
  processingTime?: number;
}

/**
 * Estado global de un servidor — usado tanto por el Context service
 * como por el History service. Campos opcionales para mantener
 * compatibilidad entre ambos usos.
 */
export interface ServerContext {
  serverId: string;
  createdAt: string;
  lastActivity: string;
  metadata?: Record<string, any>;
  translations?: TranslationLog[];
}