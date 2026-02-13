// /src/core/grammar/rules/people.rule.ts
import { ProductResult } from '../../../types';
import { logger } from '../../../utils/logger';

export class PeopleRule {
  /**
   * Une números (enums) con palabras de conteo de personas
   * Patrones: [8] + [personas]  O  [personas] + [8]
   */
  public execute(items: ProductResult[]): ProductResult[] {
    if (items.length === 0) return items;

    // 1. Extraer los componentes necesarios
    const enums = items.filter(p => p.type === 'enum');
    const people = items.filter(p => p.type === 'people');
    
    if (enums.length === 0 || people.length === 0) return items;

    const processedItems: ProductResult[] = [];
    const usedPositions = new Set<number>();

    // 2. Procesar buscando adyacencia
    for (const enumItem of enums) {
      if (usedPositions.has(enumItem.position)) continue;

      // Buscar "Personas" a la derecha (n+1) o a la izquierda (n-1)
      const adjacentPeople = people.find(p => 
        !usedPositions.has(p.position) && 
        (p.position === enumItem.position + 1 || p.position === enumItem.position - 1)
      );

      if (adjacentPeople) {
        const isEnumFirst = enumItem.position < adjacentPeople.position;
        const combinedText = isEnumFirst 
          ? `${enumItem.foundAs} ${adjacentPeople.foundAs}` 
          : `${adjacentPeople.foundAs} ${enumItem.foundAs}`;

        processedItems.push({
          productName: combinedText,
          foundAs: combinedText,
          position: Math.min(enumItem.position, adjacentPeople.position),
          count: 1,
          type: 'topping' // Lo marcamos como topping para que el NLP lo trate como modificador
        });

        usedPositions.add(enumItem.position);
        usedPositions.add(adjacentPeople.position);
        
        logger.info(`🔗 [Rule:People] Combinación detectada: "${combinedText}"`);
      } else {
        // Si el número no tiene la palabra "personas" al lado, se mantiene solo
        processedItems.push(enumItem);
        usedPositions.add(enumItem.position);
      }
    }

    // 3. Rescatar los ítems que no fueron procesados (incluyendo "people" huérfanos)
    const otherItems = items.filter(item => !usedPositions.has(item.position));

    return [...processedItems, ...otherItems].sort((a, b) => a.position - b.position);
  }
}