// /src/core/grammar/rules/topping.rule.ts
import { ProductResult } from '../../../types';
import { logger } from '../../../utils/logger';

export class ToppingRule {
  constructor(
    private secondaryNames: Map<string, Set<string>>
  ) {}

  /**
   * Une toppings con nombres secundarios adyacentes
   * Ejemplo: "Extra" (Topping) + "Cheddar" (Secondary) -> "Extra Cheddar"
   */
  public execute(items: ProductResult[]): ProductResult[] {
    if (items.length === 0) return items;

    const actualToppings = items.filter(p => p.type === 'topping');
    if (actualToppings.length === 0) return items;

    const processedToppings: ProductResult[] = [];
    const usedPositions = new Set<number>();

    for (const topping of actualToppings) {
      if (usedPositions.has(topping.position)) continue;

      // Buscar si hay algo exactamente en la posición siguiente
      const nextItem = items.find(item => item.position === topping.position + 1);
      
      if (nextItem && this.isSecondaryName(nextItem.foundAs)) {
        const concatenatedName = `${topping.foundAs} ${nextItem.foundAs}`;
        
        processedToppings.push({
          productName: concatenatedName,
          foundAs: concatenatedName,
          position: topping.position,
          count: 1,
          type: 'topping'
        });
        
        usedPositions.add(topping.position);
        usedPositions.add(nextItem.position);
        
        logger.info(`🔗 [Rule:Topping] Concatenado: "${concatenatedName}"`);
      } else {
        // Si no hay nada adyacente, se mantiene como topping individual
        processedToppings.push(topping);
        usedPositions.add(topping.position);
      }
    }

    // Filtrar los ítems originales que no fueron absorbidos por esta regla
    const finalOtherItems = items.filter(item => !usedPositions.has(item.position));

    return [...processedToppings, ...finalOtherItems].sort((a, b) => a.position - b.position);
  }

  /**
   * Helper para validar si una palabra pertenece al diccionario de nombres secundarios
   */
  private isSecondaryName(word: string): boolean {
    const lowerWord = word.toLowerCase().trim();
    
    for (const variations of this.secondaryNames.values()) {
      if (Array.from(variations).some(v => v.toLowerCase() === lowerWord)) {
        return true;
      }
    }
    return false;
  }
}