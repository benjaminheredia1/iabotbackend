// /src/core/nlp/matcher.ts
import { ProductResult } from '../../types';
import { logger } from '../../utils/logger';
import { NLPDictionaries } from './dictionaries';
import { OramaMenuService } from '../../services/orama.service';

export class NLPMatcher {
  /**
   * Ejecuta la búsqueda en todos los diccionarios disponibles
   */
  public searchAll(text: string, dicts: NLPDictionaries): ProductResult[] {
    logger.debug(`[NLPMatcher] searchAll — texto entrada: "${String(text).slice(0, 80)}"`);

    const results: ProductResult[] = [
      // // Fallback síncrono si no hay orama
      ...this.searchInVariations(text, dicts.conjunctionWords, 'conjunction'),
      //
      //
      ...this.searchInVariations(text, dicts.enumWords, 'enum'),
      ...this.searchInVariations(text, dicts.showWords, 'show'),
      ...this.searchInVariations(text, dicts.cartWords, 'cart'),
      ...this.searchInVariations(text, dicts.wipeWords, 'wipe'),
      //
      ...this.searchInVariations(text, dicts.menuWords, 'menu'),
      ...this.searchInVariations(text, dicts.existingWords, 'existing'),
      ...this.searchInVariations(text, dicts.connectionWords, 'connection'),
      ...this.searchInVariations(text, dicts.affirmativeWords, 'affirmative'),
      ...this.searchInVariations(text, dicts.negativeWords, 'negative'),
      ...this.searchInVariations(text, dicts.wantedWords, 'wanted'),
      ...this.searchInVariations(text, dicts.sendOrderWords, 'sendorder'),
      ...this.searchInVariations(text, dicts.cancelOrderWords, 'cancelorder'),
      ...this.searchInVariations(text, dicts.merchantWords, 'merchant'),
      ...this.searchInVariations(text, dicts.categoryWords, 'category'),
      ...this.searchInVariations(text, dicts.peopleWords, 'people'),
    ];

    logger.debug(`[NLPMatcher] searchAll — resultados totales: ${results.length}`);
    return results;
  }

  /**
   * Ejecuta la búsqueda asíncrona usando Orama para Productos y Toppings, 
   * y diccionarios estáticos para la gramática.
   */
  public async searchAllAsync(text: string, dicts: NLPDictionaries, oramaMenuService: OramaMenuService, locationKey: string): Promise<ProductResult[]> {
    logger.debug(`[NLPMatcher] searchAllAsync — texto entrada: "${String(text).slice(0, 80)}" con location ${locationKey}`);
    
    // 1. Buscar entidades lógicas en los diccionarios planos
    const staticResults: ProductResult[] = [
      ...this.searchInVariations(text, dicts.conjunctionWords, 'conjunction'),
      //
      ...this.searchInVariations(text, dicts.enumWords, 'enum'),
      ...this.searchInVariations(text, dicts.showWords, 'show'),
      ...this.searchInVariations(text, dicts.cartWords, 'cart'),
      ...this.searchInVariations(text, dicts.wipeWords, 'wipe'),
      //
      ...this.searchInVariations(text, dicts.menuWords, 'menu'),
      ...this.searchInVariations(text, dicts.existingWords, 'existing'),
      ...this.searchInVariations(text, dicts.connectionWords, 'connection'),
      ...this.searchInVariations(text, dicts.affirmativeWords, 'affirmative'),
      ...this.searchInVariations(text, dicts.negativeWords, 'negative'),
      ...this.searchInVariations(text, dicts.wantedWords, 'wanted'),
      ...this.searchInVariations(text, dicts.sendOrderWords, 'sendorder'),
      ...this.searchInVariations(text, dicts.cancelOrderWords, 'cancelorder'),
      ...this.searchInVariations(text, dicts.merchantWords, 'merchant'),
      ...this.searchInVariations(text, dicts.categoryWords, 'category'),
      ...this.searchInVariations(text, dicts.peopleWords, 'people'),
    ];

    // 2. Extraer N-Gramas del texto para buscar en Orama
    const oramaResults = await this.searchInOrama(text, oramaMenuService, locationKey);

    return [...staticResults, ...oramaResults];
  }

  /**
   * Genera n-gramas del texto y consulta a Orama por cada "chunk" de palabras
   */
  private async searchInOrama(text: string, oramaService: OramaMenuService, locationKey: string): Promise<ProductResult[]> {
    const results: ProductResult[] = [];
    const words = text.toLowerCase().split(/\s+/);
    
    // Configuración para escanear hasta bloques de 4 palabras (ej: "Big King Chicken Meal")
    const maxWordsCombinations = 4;

    // Palabras de gramática y cantidad: nunca deben ser el inicio de un match de producto.
    // Esto evita que "quisiera 5 pin latte" o "ahora quiero cuatro matcha" ganen sobre el match correcto.
    const ignoredStartWords = new Set([
      // Intención / show
      'dame', 'ver', 'mostrar',
      // Wanted
      'quiero', 'quieres', 'quisiera', 'deseo', 'necesito',
      // Marcadores discursivos (nunca inician un nombre de producto)
      'ahora', 'ya', 'entonces', 'bueno', 'oye', 'mira', 'hola', 'eh', 'oiga',
      // Artículos y preposiciones (nunca inician un nombre de producto)
      'el', 'la', 'los', 'las', 'le', 'lo', 'del', 'al',
      // Cantidades en palabras
      'un', 'una', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
      // Cantidades en dígitos
      '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
    ]);
    
    // Estructura temporal para evaluar matches potenciales y resolver superposiciones
    const potentialMatches: Array<{
      id: string;
      name: string;
      type: string;
      startIndex: number;
      endIndex: number;
      score: number;
      price: number;
    }> = [];

    // Generar todas las combinaciones posibles de N palabras conectadas
    for (let size = 1; size <= maxWordsCombinations; size++) {
      for (let i = 0; i <= words.length - size; i++) {
        const chunkTokens = words.slice(i, i + size);
        const chunkText = this.normalizeAccents(this.clean(chunkTokens.join(' ')));
        
        // Evitar buscar palabras demasiado cortas o conectores solos como "y", "con"
        if (chunkText.length < 3) continue;
        
        // Si absolutamente TODAS las palabras del chunk (ej: "dame tres") son palabras ignoradas, lo saltamos
        const chunkWordsClean = chunkText.toLowerCase().split(/\s+/);
        if (chunkWordsClean.every(w => ignoredStartWords.has(w))) {
           continue;
        }

        // Orama busca asíncronamente con Typo Tolerance
        // Pasamos disableLog en true para no saturar de advertencias en cada chunk fallback
        const hit = await oramaService.searchInMenu(locationKey, chunkText, true);
        
        if (hit) {
          // Orama puede hacer match muy flexible por "typo tolerance" (ej: "quiero" -> "croissant").
          // Filtramos aplicando un "Sanity Check" de superposición:
          const hw = hit.name.toLowerCase().split(/\s+/);
          const cw = chunkText.toLowerCase().split(/\s+/);

          // Filtro de proporción: si el chunk tiene más palabras que el producto + 1 tolerancia,
          // es señal de que el chunk está contaminado con palabras de gramática.
          // Ej: "ahora quiero cuatro matcha" (4 palabras) vs "MATCHA LATTE" (2) → 4 > 2+1 → RECHAZAR
          if (chunkTokens.length > hw.length + 1) {
            logger.debug(`[Orama] ❌ Match ignorado (chunk demasiado largo ${chunkTokens.length} vs producto ${hw.length} palabras): "${chunkText}" -> "${hit.name}"`);
            continue;
          }

          let hasOverlap = false;

          for (const h of hw) {
            if (h.length < 3) continue;
            for (const c of cw) {
              if (c.length < 3) continue;
              
              // Verificamos coincidencia exacta de segmento o una de estas tres:
              // 1. h contiene c
              // 2. c contiene h
              // 3. Calculamos la Levenshtein distance (typos simples) si difieren por poca cantidad de letras.
              // En vez de hardcodear palabras como "expresso", aplicamos un margen dinámico.
              // Eliminaremos signos de puntuación y espacios extras.
              const cleanH = this.normalizeAccents(h).replace(/[^a-z0-9]/g, '');
              const cleanC = this.normalizeAccents(c).replace(/[^a-z0-9]/g, '');
              
              if (cleanH === cleanC) {
                hasOverlap = true;
                break;
              }
              // Un typo de 1 sola letra (ej: expreso vs expresso) o diferencias menores
              if (Math.abs(cleanH.length - cleanC.length) <= 2) {
                
                // Comparación rápida pero más flexible para errores de fonética (s/ss/z, v/b, c/q/k, etc)
                if (cleanH.includes(cleanC) || cleanC.includes(cleanH)) {
                   hasOverlap = true;
                   break;
                }
                
                // Validar distancia Levenshtein simplificada (hasta 3 diferencias para cubrir
                // errores fonéticos de Whisper como "wheel"→"wild", "expreso"→"expresso")
                if (cleanH.length >= 4 && cleanC.length >= 4) {
                    let differences = 0;
                    for (let x = 0; x < Math.min(cleanH.length, cleanC.length); x++) {
                        if (cleanH[x] !== cleanC[x]) differences++;
                    }
                    if (differences <= 3 && Math.abs(cleanH.length - cleanC.length) <= 2) {
                        hasOverlap = true;
                        break;
                    }
                }
              }
            }
            if (hasOverlap) break;
          }
          
          // La palabra es demasiado pequeña ("té", "pan", etc.) pero sí coindice de forma 100% igual.
          const shortHit = hw.every(w => w.length < 3) && cw.some(w => w === hit.name.toLowerCase());
          
          // Ahora quitamos los hardcodes tontos. 
          // Evaluamos Orama score: Si es mayor a 1.2 O si tiene más de 3 letras idénticas cruzadas.
          // Para "expreso" / "expresso", el overlap funcionará porque la diferencia de caracteres es <= 1
          // y cleanC.includes(cleanH) (o score de Orama subirá).
          const isHighlyProbable = hit.score > 3.5; // Lo subimos de 2.0 a 3.5 porque Orama estaba dando 3.1 a "dame tres" -> "galleta"

          // Mejoramos el sanity check global
          const isSane = (hasOverlap || shortHit || isHighlyProbable);

          // Subimos el límite minimo de aceptación para evitar la confusión de "empanada" "medialuna"
          if (hit.score > 1.2 && isSane) { // LO subimos de 0.85 a 1.2 para que no deje pasar falsos positivos bajos
             // No permitir que un match de producto empiece en una palabra de gramática/cantidad.
             // Ej: "dame tres cortado" (pos 0) no debe ganar sobre "cortado" (pos 2).
             if (ignoredStartWords.has(words[i])) {
               logger.debug(`[Orama] ❌ Match ignorado (empieza en palabra de gramática "${words[i]}"): "${chunkText}" -> "${hit.name}"`);
             } else {
               logger.debug(`[Orama] ✅ Match ACEPTADO: "${chunkText}" -> "${hit.name}" (score: ${hit.score})`);
               potentialMatches.push({
                 ...hit,
                 startIndex: i,
                 endIndex: i + size - 1, // índice inclusivo
                 score: hit.score,
               });
             }
          } else if (hit) {
             logger.debug(`[Orama] ❌ Match ignorado por sanity check: "${chunkText}" -> "${hit.name}" (score: ${hit.score})`);
          }
        }
      }
    }

    // Resolver ambigüedad: Favorecer productos sobre categorías; dentro del mismo tipo, mayor longitud y score.
    // Ej: "LATTE FRIO" (producto) prevalece sobre "Bebidas frías" (categoría) aunque la categoría tenga mayor score.
    const typePriority = (t: string) => t === 'product' ? 3 : t === 'topping' ? 2 : 1; // category = 1 (menor)
    potentialMatches.sort((a, b) => {
      const pd = typePriority(b.type) - typePriority(a.type);
      if (pd !== 0) return pd;
      const ld = (b.endIndex - b.startIndex) - (a.endIndex - a.startIndex);
      if (ld !== 0) return ld;
      return b.score - a.score;
    });

    const usedIndices = new Set<number>();
    
    // Asignar en orden y marcar los espacios como consumidos
    for (const match of potentialMatches) {
        let overlap = false;
        for (let k = match.startIndex; k <= match.endIndex; k++) {
            if (usedIndices.has(k)) overlap = true;
        }

        if (!overlap) {
            results.push({
                productName: match.name,
                foundAs: match.name, // El nombre limpio que tiene la BBDD
                position: match.startIndex,
                count: 1, // El NLP resolverá si hay varias cantidades
                type: match.type // 'product' o 'topping'
            });

            for (let k = match.startIndex; k <= match.endIndex; k++) {
                usedIndices.add(k);
            }
        }
    }

    return results;
  }

  /**
   * Lógica central de búsqueda con soporte para N-gramas y ambigüedad
   */
  private searchInVariations(text: string, variationsMap: Map<string, Set<string>>, type: string): ProductResult[] {
    logger.debug(`[NLPMatcher] searchInVariations — type=${type} texto="${String(text).slice(0,60)}"`);
    const results: ProductResult[] = [];
    const counts: Map<string, number> = new Map();
    const words = text.toLowerCase().split(/\s+/);

    // 1. Detección de posibles matches (1, 2 y 3 palabras)
    const allPossibleMatches: Array<{
      mainKey: string;
      variation: string;
      wordIndex: number;
      wordCount: number;
    }> = [];

    for (const [mainKey, variations] of variationsMap) {
      for (const variation of variations) {
        const lowerVariation = variation.toLowerCase();
        
        // Match de 1 palabra
        words.forEach((word, wordIndex) => {
          if (this.clean(word) === lowerVariation) {
            allPossibleMatches.push({ mainKey, variation, wordIndex, wordCount: 1 });
          }
        });

        // Match de 2 palabras
        for (let i = 0; i < words.length - 1; i++) {
          if (this.clean(`${words[i]} ${words[i + 1]}`) === lowerVariation) {
            allPossibleMatches.push({ mainKey, variation, wordIndex: i, wordCount: 2 });
          }
        }

        // Match de 3 palabras
        for (let i = 0; i < words.length - 2; i++) {
          if (this.clean(`${words[i]} ${words[i + 1]} ${words[i + 2]}`) === lowerVariation) {
            allPossibleMatches.push({ mainKey, variation, wordIndex: i, wordCount: 3 });
          }
        }
      }
    }

    logger.debug(`[NLPMatcher] searchInVariations — posibles matches encontrados: ${allPossibleMatches.length}`);
    if (allPossibleMatches.length > 0) {
      logger.debug(`[NLPMatcher] sample matches: ${JSON.stringify(allPossibleMatches.slice(0,5))}`);
    }

    // 2. Consolidación de matches consecutivos (ej: "Coca" + "Cola")
    const consolidatedMatches = this.consolidate(allPossibleMatches, words);
    logger.debug(`[NLPMatcher] consolidatedMatches: ${consolidatedMatches.length}`);

    // 3. Filtrado de sub-matches (Si encuentro "Hamburguesa Doble", elimino "Hamburguesa")
    const filteredMatches = this.filterSubMatches(consolidatedMatches);
    logger.debug(`[NLPMatcher] filteredMatches: ${filteredMatches.length}`);

    // 4. Detección de Ambigüedad (Mismo texto para diferentes productos)
    const finalMatches = this.handleAmbiguity(filteredMatches);
    logger.debug(`[NLPMatcher] finalMatches (post-ambiguity): ${finalMatches.length}`);

    // 5. Formateo de resultados finales
    for (const match of finalMatches) {
      const currentCount = (counts.get(match.mainKey) || 0) + 1;
      counts.set(match.mainKey, currentCount);
      
      const result = {
        productName: `${match.mainKey} ${currentCount}`,
        foundAs: match.mainKey,
        position: match.wordIndex,
        count: currentCount,
        type: type
      } as ProductResult;

      logger.debug(`[NLPMatcher] match -> ${JSON.stringify(result)}`);
      results.push(result);
    }

    return results;
  }

  // --- Helpers de Procesamiento ---

  private clean(text: string): string {
    return text.replace(/[¿?¡!,;:.\n\r\t]/g, '').trim();
  }

  /** Elimina tildes y diacríticos: frío → frio, máte → mate */
  private normalizeAccents(text: string): string {
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  private consolidate(matches: any[], words: string[]): any[] {
    const consolidated: any[] = [];
    const processedIndices = new Set<number>();

    for (let i = 0; i < matches.length; i++) {
      if (processedIndices.has(i)) continue;
      const current = matches[i];
      let consecutive = [current];
      let nextPos = current.wordIndex + current.wordCount;

      for (let j = i + 1; j < matches.length; j++) {
        const other = matches[j];
        if (!processedIndices.has(j) && other.mainKey === current.mainKey && other.wordIndex === nextPos) {
          consecutive.push(other);
          processedIndices.add(j);
          nextPos = other.wordIndex + other.wordCount;
        }
      }

      if (consecutive.length > 1) {
        const totalCount = consecutive.reduce((sum, m) => sum + m.wordCount, 0);
        consolidated.push({
          ...current,
          variation: words.slice(current.wordIndex, current.wordIndex + totalCount).join(' '),
          wordCount: totalCount
        });
      } else {
        consolidated.push(current);
      }
      processedIndices.add(i);
    }
    return consolidated;
  }

  private filterSubMatches(matches: any[]): any[] {
    return matches.filter(m => !matches.some(other => 
      m !== other && 
      other.wordCount > m.wordCount && 
      m.wordIndex >= other.wordIndex && 
      (m.wordIndex + m.wordCount) <= (other.wordIndex + other.wordCount)
    ));
  }

  private handleAmbiguity(matches: any[]): any[] {
    const groups = new Map<number, any[]>();
    matches.forEach(m => {
      if (!groups.has(m.wordIndex)) groups.set(m.wordIndex, []);
      groups.get(m.wordIndex)!.push(m);
    });

    let final: any[] = [];
    groups.forEach((group) => {
      const keys = new Set(group.map(m => m.mainKey));
      if (keys.size > 1) {
        final.push({
          mainKey: `ambiguous:[${Array.from(keys).join('|')}]`,
          variation: group[0].variation,
          wordIndex: group[0].wordIndex,
          wordCount: group[0].wordCount
        });
      } else {
        final.push(group[0]);
      }
    });
    return final;
  }
}