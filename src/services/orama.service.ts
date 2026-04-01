import { create, insert, search, Orama } from '@orama/orama';
import * as fs from 'fs';
import * as path from 'path';
import { logger } from '../utils/logger';

export interface MenuSearchResult {
  id: string;
  name: string;
  type: 'product' | 'topping' | 'category';
  price: number;
  score: number;
}

// Prefijo fijo que ayuda a Whisper a entender el dominio de pedidos en español
// Reducido al mínimo útil para dejar más espacio a los nombres del menú
const WHISPER_PROMPT_PREFIX = 'quiero, dame, una, dos, tres, sin, con, extra, ';
// Límite real de Whisper: 224 tokens. En español ~3.5 chars/token ≈ 784 chars.
// Usamos 750 para estar seguros dentro del límite sin cortar tokens a la mitad.
const PROMPT_MAX_CHARS = 750;

export class OramaMenuService {
  // Map para guardar instancias de Orama indexadas por locationId (y opcionalmente clientId).
  // Por ejemplo: 'c1_l14' -> Orama instance
  private instances: Map<string, Orama<any>> = new Map();
  // Cache de prompts precalculados para evitar lectura de disco en cada request
  private promptCache: Map<string, string> = new Map();
  // Cache de nombres de productos válidos por location (para validación whitelist post-NLP)
  private validNames: Map<string, Set<string>> = new Map();

  constructor() {
    // Al inicializar el servicio podemos pre-cargar los json existentes
    this.loadAllMenus();
  }

  /**
   * Escanea el directorio de contextos y carga todos los menús persistidos.
   */
  private loadAllMenus(): void {
    const contextsDir = path.join(process.cwd(), 'data', 'contexts');
    if (!fs.existsSync(contextsDir)) return;

    const files = fs.readdirSync(contextsDir);
    const menuFiles = files.filter(f => f.startsWith('menu_') && f.endsWith('.json'));

    for (const file of menuFiles) {
      // Extraemos identificadores. ej: menu_c1_l14.json -> c1_l14
      const match = file.match(/menu_(.+)\.json/);
      if (match && match[1]) {
        const key = match[1];
        const filePath = path.join(contextsDir, file);
        try {
          const rawData = fs.readFileSync(filePath, 'utf-8');
          const menuData = JSON.parse(rawData);
          this.buildIndexForLocation(key, menuData);
        } catch (error) {
          logger.error(`[Orama] Error cargando el menú ${file}:`, error);
        }
      }
    }
  }

  /**
   * Crea o reconstruye el índice de Orama para un menú específico y lo guarda en caché.
   * Se debe llamar también desde el WebhookController cuando se actualiza un menú.
   */
  public async buildIndexForLocation(key: string, menuData: any): Promise<void> {
    try {
      logger.info(`[Orama] Construyendo índice para el menú: ${key}`);
      
      const db = await create({
        schema: {
          id: 'string',
          name: 'string',
          type: 'string',   // 'product', 'topping', 'category'
          price: 'number',
          description: 'string',
        }
      });

      // Extraer datos del JSON (soportando tanto array directo en .menu o .categories o .menu.categories)
      let categoriesToScan = [];
      if (Array.isArray(menuData.categories)) {
        categoriesToScan = menuData.categories;
      } else if (Array.isArray(menuData.menu)) {
        categoriesToScan = menuData.menu;
      } else if (menuData.menu && Array.isArray(menuData.menu.categories)) {
        categoriesToScan = menuData.menu.categories;
      }
      
      const validProductNames = new Set<string>();

      if (Array.isArray(categoriesToScan)) {
        for (const cat of categoriesToScan) {
          // Insertamos la categoría como entidad reconocible
          await insert(db, {
            id: cat.id ? String(cat.id) : `cat_${Date.now()}`,
            name: cat.name || '',
            type: 'category',
            price: 0,
            description: '',
          });

          if (cat.products && Array.isArray(cat.products)) {
            for (const prod of cat.products) {
              // Insertamos el producto principal
              await insert(db, {
                id: String(prod.id),
                name: prod.name || '',
                type: 'product',
                price: prod.price || 0,
                description: prod.description || '',
              });
              // Registrar nombre en whitelist de productos válidos
              if (prod.name) validProductNames.add(prod.name.toLowerCase().trim());

              // Insertamos los toppings o modificadores
              if (prod.toppings && Array.isArray(prod.toppings)) {
                for (const top of prod.toppings) {
                  const subItems = top.subToppings || top.subtoppings || top.options || [];
                  
                  if (Array.isArray(subItems) && subItems.length > 0) {
                    for (const sub of subItems) {
                      await insert(db, {
                        id: String(sub.id || `sub_${Date.now()}_${Math.random()}`),
                        name: sub.name || '',
                        type: 'topping',
                        price: sub.price || 0,
                        description: '',
                      });
                    }
                  } else if (top.name && top.name.toLowerCase() !== "extra" && top.name.toLowerCase() !== "opciones") {
                    await insert(db, {
                      id: String(top.id || `top_${Date.now()}`),
                      name: top.name || '',
                      type: 'topping',
                      price: top.price || 0,
                      description: '',
                    });
                  }
                }
              }
            }
          }
        }
      }

      // Guardar la instancia compilada y el whitelist de nombres válidos
      this.instances.set(key, db);
      this.validNames.set(key, validProductNames);

      // Precalcular y cachear el prompt para Whisper (evita lectura de disco por request)
      const prompt = this.buildPromptFromMenu(menuData);
      this.promptCache.set(key, prompt);
      logger.info(`[Orama] Índice de memoria listo para ${key}. Prompt: ${prompt.slice(0, 60)}...`);

    } catch (err) {
      logger.error(`[Orama] Fallo construyendo el índice para ${key}:`, err);
    }
  }

  /**
   * Extrae palabras clave del menú y construye el initial_prompt optimizado para Whisper.
   * Incluye prefijo de vocabulario de pedidos + nombres de productos y toppings.
   */
  private buildPromptFromMenu(menuData: any): string {
    const productNames: string[] = [];
    const toppingNames: string[] = [];

    let categoriesToScan: any[] = [];
    if (Array.isArray(menuData.categories)) {
      categoriesToScan = menuData.categories;
    } else if (Array.isArray(menuData.menu)) {
      categoriesToScan = menuData.menu;
    } else if (menuData.menu && Array.isArray(menuData.menu.categories)) {
      categoriesToScan = menuData.menu.categories;
    }

    for (const cat of categoriesToScan) {
      if (Array.isArray(cat.products)) {
        for (const prod of cat.products) {
          if (prod.name) productNames.push(prod.name.toLowerCase());
          for (const top of (prod.toppings || [])) {
            const subItems = top.subToppings || top.subtoppings || top.options || [];
            if (subItems.length > 0) {
              for (const sub of subItems) { if (sub.name) toppingNames.push(sub.name.toLowerCase()); }
            } else if (top.name) {
              toppingNames.push(top.name.toLowerCase());
            }
          }
        }
      }
    }

    // Productos primero: si hay truncamiento, se pierden los toppings (palabras genéricas
    // que Whisper ya conoce) y no los nombres específicos del menú que sí necesitan bias.
    const uniqueProducts = [...new Set(productNames)].join(', ');
    const uniqueToppings = [...new Set(toppingNames)].join(', ');
    const keywords = uniqueToppings ? `${uniqueProducts}, ${uniqueToppings}` : uniqueProducts;

    const full = WHISPER_PROMPT_PREFIX + keywords;
    // Truncar respetando el límite real de tokens de Whisper
    return full.length > PROMPT_MAX_CHARS ? full.slice(0, PROMPT_MAX_CHARS) : full;
  }

  /**
   * Devuelve el prompt precalculado para una ubicación.
   * Si no existe en cache (menú no recibido aún), devuelve fallback genérico.
   */
  public getCachedPrompt(key: string): string {
    if (this.promptCache.has(key)) return this.promptCache.get(key)!;
    // Fallback: buscar cualquier prompt disponible
    if (this.promptCache.size > 0) {
      return this.promptCache.values().next().value!;
    }
    return WHISPER_PROMPT_PREFIX + 'hamburguesa, papas, refresco, bebida';
  }

  /**
   * Verifica si un nombre de producto existe en el menú real del local.
   * Usado como whitelist post-NLP para descartar alucinaciones de Whisper.
   * - Si no hay menú cargado para la key → retorna true (no filtrar, evitar falsos negativos)
   * - Si hay menú → retorna true solo si el nombre coincide exactamente (case-insensitive)
   */
  public isValidProduct(key: string, name: string): boolean {
    let names = this.validNames.get(key);
    // Fallback: si no existe la key exacta, usar la primera disponible
    if (!names && this.validNames.size > 0) {
      names = this.validNames.values().next().value!;
    }
    if (!names) return true; // Sin menú cargado → no filtrar
    return names.has(name.toLowerCase().trim());
  }

  /**
   * Busca un término hablado dentro del menú específico de un local.
   */
  public async searchInMenu(key: string, term: string, disableLog = false): Promise<MenuSearchResult | null> {
    let db = this.instances.get(key);
    
    // Fallback: si no encuentra la key solicitada, intenta usar la primera que encuentre.
    if (!db && this.instances.size > 0) {
      const firstKey = this.instances.keys().next().value;
      if (firstKey) {
        if (!disableLog) logger.warn(`[Orama] No se encontró índice para key: ${key}. Cayendo a: ${firstKey}`);
        db = this.instances.get(firstKey);
      }
    }

    if (!db) {
      if (!disableLog) logger.warn(`[Orama] No se encontró índice para key: ${key}. ¿El tótem envió el menú?`);
      return null;
    }

    // Tolerancia 3 para términos normales: cubre errores fonéticos de Whisper como "wheel"→"wild"
    const toleranceLevel = term.length <= 3 ? 0 : term.length <= 4 ? 1 : 3;

    const results = await search(db, {
      term: term,
      tolerance: toleranceLevel, 
      limit: 1,     // Solo queremos la coincidencia más probable
      properties: ['name'] // Quitamos description para evitar falsos positivos con palabras de conectores o intenciones
    });

    if (results.hits.length > 0) {
      const hit = results.hits[0];
      // Incrementamos el score mínimo para evitar coincidencias pobres
      if (hit.score > 1.5) {
         return {
            id: hit.document.id as string,
            name: hit.document.name as string,
            type: hit.document.type as 'product' | 'topping' | 'category',
            price: hit.document.price as number,
            score: hit.score
         };
      }
    }

    return null;
  }
}
