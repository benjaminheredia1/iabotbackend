// /src/core/grammar/base.rule.ts
import { ProductResult } from '../../types';

/**
 * Contrato base para todas las reglas gramaticales.
 * Todas deben recibir un array de resultados y devolverlo procesado.
 */
export interface IGrammarRule {
  execute(items: ProductResult[]): ProductResult[];
}