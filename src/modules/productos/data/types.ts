import type { CategoryId } from '@/core/lib/categories';

/** Un supermercado que has añadido (Mercadona, Lidl…). Borrar = archivar (sus precios se ocultan). */
export interface Store {
  id: string;
  name: string;
  /** Orden en las listas (menor primero). */
  order: number;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Un producto del hogar (comida, limpieza…). Borrar = archivar. */
export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  /** Formato o tamaño: "1 L", "pack 6", "500 g" ('' = sin indicar). Sirve para comparar lo mismo. */
  format: string;
  /** Supermercado donde prefieres comprarlo aunque no sea el más barato (null = el más barato). */
  preferredStoreId: string | null;
  note: string;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ProductInput = Pick<Product, 'name' | 'category' | 'format' | 'note'>;

/**
 * Precio de un producto en un supermercado. Id fijo `<productId>:<storeId>` (uno por pareja),
 * así dos dispositivos no crean duplicados.
 */
export interface Price {
  id: string;
  productId: string;
  storeId: string;
  priceCents: number;
  createdAt: string;
  updatedAt: string;
}

export const priceId = (productId: string, storeId: string) => `${productId}:${storeId}`;

export interface ProductosExport {
  stores: Store[];
  products: Product[];
  prices: Price[];
}

/** Dónde comprar un producto según precios y preferencia (lib/recommend.ts). */
export interface Recommendation {
  product: Product;
  /** Supermercado elegido: el preferido o, si no hay, el más barato. null = sin precios. */
  storeId: string | null;
  /** Precio en el supermercado elegido (null si es el preferido y no tiene precio apuntado). */
  priceCents: number | null;
  reason: 'preferred' | 'cheapest' | 'none';
  /** El más barato, si es otro distinto del elegido (para enseñar cuánto cuesta la preferencia). */
  cheapest: { storeId: string; priceCents: number } | null;
}
