// /src/core/nlp.ts
import { ProductResult } from '../types';
import { logger } from '../utils/logger';
import { NLPDictionaries } from './nlp/dictionaries';
import { NLPMatcher } from './nlp/matcher';
import { GrammarEngine } from './grammar/engine';

export class NLP {
  private dictionaries: NLPDictionaries;
  private matcher: NLPMatcher;

  constructor(private jsonContextFunction: (phone: string, mode: number) => boolean) {
    // Inicializamos las piezas del rompecabezas
    this.dictionaries = new NLPDictionaries();
    this.matcher = new NLPMatcher();
    logger.info('🧠 Sistema NLP (Orquestador) inicializado correctamente.');
  }

  /**
   * Proceso principal de identificación de productos y comandos
   */
  public identifyProd(text: string, phone: string): ProductResult[] {
    // 1. Actualizar el contexto del usuario (lógica original)
    this.jsonContextFunction(phone, 2);

    // 2. Fase de Búsqueda: Localizar todos los términos conocidos
    const rawResults = this.matcher.searchAll(text, this.dictionaries);

    // 3. Fase Gramatical: Aplicar motor de reglas (Pipeline)
    const grammarEngine = new GrammarEngine(
      this.dictionaries.secondaryNames,
      this.dictionaries.productVariations,
      text
    );

    const verifiedResults = grammarEngine.run(rawResults);

    // 4. Retornar resultados ordenados por posición en el texto
    return verifiedResults.sort((a, b) => a.position - b.position);
  }

  /**
   * Helper para verificar si una palabra es una especificación (usado externamente)
   */
  public isSpecification(word: string): boolean {
    const lowerWord = word.toLowerCase().trim();
    
    for (const variations of this.dictionaries.specificationsVariations.values()) {
      if (Array.from(variations).some(v => v.toLowerCase() === lowerWord)) {
        logger.info(`✅ [NLP] "${word}" detectada como especificación.`);
        return true;
      }
    }
    
    return false;
  }
}