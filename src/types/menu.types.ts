// /src/types/menu.types.ts

/**
 * Representa una categoría del menú (ej: "Hamburguesas", "Bebidas")
 */
export interface Category {
  id: string;
  name: string;
  products: Product[];
}

/**
 * La entidad principal del catálogo.
 */
export interface Product {
  id: string;
  name: string;
  price: number;
  sku: string;
  status?: string;
  offerDays?: number[];
  channels?: string[]; // ej: ['whatsapp', 'totem', 'web']
  toppings: Topping[];
}

/**
 * Grupos de opciones o extras para un producto.
 * Define reglas como "mínimo 1, máximo 3".
 */
export interface Topping {
  id: string;
  name: string;
  min: number;
  max: number;
  subtoppings: Subtopping[];
}

/**
 * La opción final que el usuario elige (ej: "Extra Queso", "Sin Cebolla")
 */
export interface Subtopping {
  id: string;
  name: string;
  sku: string;
  price: number;
}