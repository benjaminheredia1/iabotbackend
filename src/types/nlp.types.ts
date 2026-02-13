// /src/types/nlp.types.ts

/**
 * Representa un término individual encontrado en el texto (producto, topping, enum, etc.)
 */
export interface ProductResult {
  productName: string;
  foundAs: string;
  position: number;
  count: number;
  type?: string; // 'product', 'topping', 'enum', 'people', 'connection', etc.
}

/**
 * Representa una frase procesada con su contexto gramatical
 */
export interface ContextualPhrase {
  type: string;
  conjunction: string;
  product: string;
  phrase: string;
  distance: number;
  position: number;
  conjunctionPosition: number;
  productPosition: number;
  createdAt: string;
  ruleApplied: string;
  isValid: boolean;
  toppings?: Array<{
    name: string;
    foundAs: string;
    position: number;
  }>;
  specifications?: Array<{
    name: string;
    foundAs: string;
    position: number;
  }>;
}

/**
 * El resultado final de pasar el texto por el motor de reglas.
 * Define qué acciones debe tomar el bot (mostrar menú, limpiar carrito, etc.)
 */
export interface RuleResult {
  phrases: ContextualPhrase[];
  rulesApplied: string[];
  showCart?: boolean;
  wipeCart?: boolean;
  showMenu?: boolean;
  existingQuery?: boolean;
  queriedProduct?: string;
  specificationQuery?: boolean;
  queriedSpecification?: string;
  deleteProduct?: boolean;
  productToDelete?: string;
  specificationsToMatch?: string[];
  productNameCompletion?: boolean;
  completionProduct?: string;
  sendOrder?: boolean;
  cancelOrder?: boolean;
  showMerchantInfo?: boolean;
  categoryQuery?: boolean;
  queriedCategory?: string;
}