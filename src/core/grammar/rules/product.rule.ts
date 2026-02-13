// /src/core/grammar/rules/product.rule.ts
import { ProductResult } from '../../../types';
import { logger } from '../../../utils/logger';

export class ProductRule {
  constructor(
    private productVariations: Map<string, Set<string>>,
    private originalText: string
  ) {}

  /**
   * Ejecuta la lógica de concatenación de productos adyacentes
   */
  public execute(items: ProductResult[]): ProductResult[] {
    if (items.length < 2) return items;

    // 1. Separar productos de otros ítems
    const actualProducts = items
      .filter(p => !p.type || p.type === 'product')
      .sort((a, b) => a.position - b.position);
    
    const otherItems = items.filter(p => p.type && p.type !== 'product');

    const processedProducts: ProductResult[] = [];
    const usedIndices = new Set<number>();
    let i = 0;

    // 2. Algoritmo de concatenación por adyacencia
    while (i < actualProducts.length) {
      if (usedIndices.has(i)) { i++; continue; }

      let currentProduct = actualProducts[i];
      usedIndices.add(i);
      let currentEndPosition = currentProduct.position;
      let hasChanged = true;

      while (hasChanged) {
        hasChanged = false;
        
        for (let j = i + 1; j < actualProducts.length; j++) {
          if (usedIndices.has(j)) continue;
          
          const nextProduct = actualProducts[j];
          
          // Verificar si están pegados (Posición N y N+1)
          if (nextProduct.position === currentEndPosition + 1) {
            
            // Regla: No unir si son exactamente el mismo producto detectado
            if (currentProduct.foundAs === nextProduct.foundAs) {
              usedIndices.add(j);
              continue;
            }
            
            const wouldConcatenate = `${currentProduct.foundAs} ${nextProduct.foundAs}`;
            
            // Regla: No unir si el resultado ya existe como producto individual en el menú
            if (this.checkIfProductExists(wouldConcatenate)) {
              logger.info(`[Rule:Product] Abortando unión: "${wouldConcatenate}" ya existe en el menú.`);
              break;
            }
            
            // Aplicar unión
            currentProduct = {
              productName: wouldConcatenate,
              foundAs: wouldConcatenate,
              position: currentProduct.position,
              count: 1,
              type: 'product'
            };
            
            currentEndPosition = nextProduct.position;
            logger.info(`🔗 [Rule:Product] Uniendo: "${wouldConcatenate}"`);
            
            usedIndices.add(j);
            hasChanged = true;
            break; 
          }
        }
      }
      processedProducts.push(currentProduct);
      i++;
    }

    // 3. Re-ensamblar y ordenar
    return [...processedProducts, ...otherItems].sort((a, b) => a.position - b.position);
  }

  /**
   * Verifica si la combinación existe en el texto o variaciones
   */
  private checkIfProductExists(productName: string): boolean {
    const lowerName = productName.toLowerCase().trim();
    
    // Check en texto original
    if (this.originalText.includes(lowerName)) return true;
    
    // Check en mapa de variaciones
    for (const [mainKey, variations] of this.productVariations) {
      if (mainKey.toLowerCase() === lowerName) return true;
      if (Array.from(variations).some(v => v.toLowerCase() === lowerName)) return true;
    }
    
    return false;
  }
}