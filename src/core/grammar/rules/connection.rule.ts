// /src/core/grammar/rules/connection.rule.ts
import { ProductResult } from '../../../types';
import { logger } from '../../../utils/logger';

export class ConnectionRule {
  /**
   * Une productos a través de una palabra de conexión
   * Patrón: [Producto] + [Conexión] + [Producto]
   * Ejemplo: "Café" + "con" + "Leche" -> "Café con Leche"
   */
  public execute(items: ProductResult[]): ProductResult[] {
    if (items.length < 3) return items; // Se necesitan al menos 3 elementos para este patrón

    // 1. Filtrar los componentes
    const products = items.filter(p => p.type === 'product').sort((a, b) => a.position - b.position);
    const connections = items.filter(p => p.type === 'connection');
    
    if (products.length < 2 || connections.length === 0) return items;

    const processedItems: ProductResult[] = [];
    const usedPositions = new Set<number>();

    // 2. Buscar la secuencia Producto (n) -> Conexión (n+1) -> Producto (n+2)
    for (let i = 0; i < products.length; i++) {
      const currentProduct = products[i];
      if (usedPositions.has(currentProduct.position)) continue;

      // Buscar si hay una conexión inmediatamente después del producto actual
      const conn = connections.find(c => c.position === currentProduct.position + 1);
      
      if (conn) {
        // Buscar si hay OTRO producto inmediatamente después de la conexión
        const nextProduct = products.find(p => p.position === conn.position + 1);

        if (nextProduct) {
          const combinedName = `${currentProduct.foundAs} ${conn.foundAs} ${nextProduct.foundAs}`;
          
          processedItems.push({
            productName: combinedName,
            foundAs: combinedName,
            position: currentProduct.position,
            count: 1,
            type: 'product'
          });

          usedPositions.add(currentProduct.position);
          usedPositions.add(conn.position);
          usedPositions.add(nextProduct.position);
          
          logger.info(`🔗 [Rule:Connection] Unión compuesta detectada: "${combinedName}"`);
          continue;
        }
      }
      
      // Si no se cumple el patrón completo, mantenemos el producto actual
      processedItems.push(currentProduct);
      usedPositions.add(currentProduct.position);
    }

    // 3. Rescatar conexiones o ítems que no fueron procesados
    const otherItems = items.filter(item => !usedPositions.has(item.position));

    return [...processedItems, ...otherItems].sort((a, b) => a.position - b.position);
  }
}