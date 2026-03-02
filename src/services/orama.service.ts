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

export class OramaMenuService {
  // Map para guardar instancias de Orama indexadas por locationId (y opcionalmente clientId).
  // Por ejemplo: 'c1_l14' -> Orama instance
  private instances: Map<string, Orama<any>> = new Map();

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

      // Extraer datos del JSON (soportando tanto array directo en .menu o .categories)
      const categoriesToScan = menuData.menu || menuData.categories || [];
      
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

      // Guardar la instancia compilada en nuestro diccionario Map
      this.instances.set(key, db);
      logger.info(`[Orama] Índice de memoria listo para ${key}.`);

    } catch (err) {
      logger.error(`[Orama] Fallo construyendo el índice para ${key}:`, err);
    }
  }

  /**
   * Busca un término hablado dentro del menú específico de un local.
   */
  public async searchInMenu(key: string, term: string): Promise<MenuSearchResult | null> {
    const db = this.instances.get(key);
    
    if (!db) {
      logger.warn(`[Orama] No se encontró índice para key: ${key}. ¿El tótem envió el menú?`);
      return null;
    }

    const results = await search(db, {
      term: term,
      tolerance: 2, // Permite 2 errores ortográficos/letras (Ej: "bigin" vs "big king")
      limit: 1,     // Solo queremos la coincidencia más probable
      properties: ['name', 'description']
    });

    if (results.hits.length > 0) {
      const hit = results.hits[0];
      // Retornar solo si la coincidencia tiene buen score (evita devolver basura aleatoria)
      if (hit.score > 0.5) {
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
