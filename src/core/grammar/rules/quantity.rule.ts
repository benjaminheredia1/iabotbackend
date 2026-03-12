import { ProductResult } from '../../../types';
import { IGrammarRule } from '../base.rule';

export class QuantityRule implements IGrammarRule {
  public execute(items: ProductResult[]): ProductResult[] {
    const finalItems: ProductResult[] = [];
    let pendingQuantity = 1;
    // Ordenar por posición; en caso de empate, enum va primero para que la cantidad
    // se capture antes de que el producto la consuma.
    items = [...items].sort((a, b) => {
      if (a.position !== b.position) return a.position - b.position;
      if (a.type === 'enum' && b.type !== 'enum') return -1;
      if (b.type === 'enum' && a.type !== 'enum') return 1;
      return 0;
    });

    for (const item of items) {
      if (item.type === 'enum') {
        const parsed = parseInt(item.foundAs);
        if (!isNaN(parsed) && parsed > 0) {
          pendingQuantity = parsed;
        } else if (item.foundAs === 'un' || item.foundAs === 'una' || item.foundAs === 'uno') {
          pendingQuantity = 1;
        } else if (item.foundAs === 'dos') {
          pendingQuantity = 2;
        } else if (item.foundAs === 'tres') {
          pendingQuantity = 3;
        } else if (item.foundAs === 'cuatro') {
          pendingQuantity = 4;
        } else if (item.foundAs === 'cinco') {
          pendingQuantity = 5;
        } else {
             // Fallback for custom parsing if needed. Wait, dictionary usually maps to mainKey=2, variation=dos
             const num = parseInt(item.productName.split(' ')[0]);
             if (!isNaN(num)) pendingQuantity = num;
        }
        // No añadimos el enum al finalItems porque ya lo vamos a absorber
      } else if (item.type === 'product' || item.type === 'topping') {
        item.count = pendingQuantity;
        pendingQuantity = 1; // reset después de aplicarlo
        finalItems.push(item);
      } else {
        finalItems.push(item);
      }
    }
    
    return finalItems;
  }
}
