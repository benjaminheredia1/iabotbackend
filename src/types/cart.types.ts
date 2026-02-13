// /src/types/cart.types.ts
import { ContextualPhrase } from './nlp.types';

/**
 * Representa el estado actual de los ítems que el usuario intenta pedir
 */
export interface CartContext {
  products: Array<{
    name: string;
    sentencePosition: number;
    foundAs: string;
    count: number;
  }>;
  conjunctions: Array<{
    name: string;
    sentencePosition: number;
    foundAs: string;
    count: number;
  }>;
  toppings: Array<{
    name: string;
    sentencePosition: number;
    foundAs: string;
    count: number;
  }>;
  specifications: Array<{
    name: string;
    sentencePosition: number;
    foundAs: string;
    count: number;
  }>;
  contextual: ContextualPhrase[];
  processedProducts: Array<{
    toppingRequirements: any[];
    availableToppings: any[];
    product: string;
    toppings: string[];
    phrase: string;
    isComplete: boolean;
  }>;
  confirmedOrderId?: string;
}

/**
 * Estructura de un mensaje individual en el historial
 */
export interface MessageHistory {
  timestamp: string;
  message: string;
  type: 'text' | 'audio' | 'location';
  direction: 'incoming' | 'outgoing';
}

/**
 * Toda la información acumulada de una conversación específica
 */
export interface ConversationData {
  phoneNumber: string;
  createdAt: string;
  lastInteraction: string;
  history: MessageHistory[];
  blocked: boolean;
  cartContext?: CartContext;
}

/**
 * Contexto simplificado para exportación o manejo rápido
 */
export interface ConversationContext {
  phone: string;
  cartContext: CartContext;
  createdAt: string;
  lastActivity: string;
}