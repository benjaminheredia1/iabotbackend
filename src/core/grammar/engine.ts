// /src/core/grammar/engine.ts
import { ProductResult } from '../../types';
import { logger } from '../../utils/logger';
import { IGrammarRule } from './base.rule';

// Importación de las reglas que creamos
import { ProductRule } from './rules/product.rule';
import { ToppingRule } from './rules/topping.rule';
import { PeopleRule } from './rules/people.rule';
import { ConnectionRule } from './rules/connection.rule';
import { QuantityRule } from './rules/quantity.rule';

export class GrammarEngine {
  private rules: IGrammarRule[];

  constructor(
    secondaryNames: Map<string, Set<string>>,
    productVariations: Map<string, Set<string>>,
    originalText: string
  ) {
    /**
     * IMPORTANTE: El orden de ejecución afecta el resultado.
     * 1. Unimos números con personas (8 personas).
     * 2. Unimos productos compuestos (Hamburguesa con Queso).
     * 3. Unimos productos adyacentes (Doble Carne).
     * 4. Unimos toppings con sus marcas/especificaciones.
     * 5. Aplicamos cantides a los productos.
     */
    this.rules = [
      new PeopleRule(),
      new ConnectionRule(),
      new ProductRule(productVariations, originalText),
      new ToppingRule(secondaryNames),
      new QuantityRule()
    ];
  }

  /**
   * Pasa los resultados por todas las reglas configuradas
   */
  public run(initialResults: ProductResult[]): ProductResult[] {
    logger.info(`🧪 Iniciando motor gramatical para ${initialResults.length} elementos...`);

    const finalResults = this.rules.reduce((currentItems, rule) => {
      return rule.execute(currentItems);
    }, initialResults);

    logger.info(`✅ Procesamiento gramatical completado. Quedaron ${finalResults.length} elementos.`);
    
    return finalResults;
  }
}