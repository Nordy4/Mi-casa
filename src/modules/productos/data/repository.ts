import type { Price, Product, ProductInput, ProductosExport, Store } from './types';

/**
 * Contrato de acceso a datos del módulo Productos.
 * Las pantallas no lo usan directamente: pasan por `hooks.ts`.
 */
export interface ProductosRepository {
  /** Supermercados no archivados, por `order`. */
  listStores(): Promise<Store[]>;
  addStore(name: string): Promise<void>;
  renameStore(id: string, name: string): Promise<void>;
  /** Sube (-1) o baja (+1) un supermercado en el orden. */
  moveStore(id: string, dir: -1 | 1): Promise<void>;
  /** Archiva el supermercado y quita la preferencia de los productos que lo tenían. */
  archiveStore(id: string): Promise<void>;

  /** Productos no archivados, por nombre. */
  listProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  addProduct(input: ProductInput): Promise<string>;
  updateProduct(id: string, input: ProductInput): Promise<void>;
  setPreferredStore(productId: string, storeId: string | null): Promise<void>;
  archiveProduct(id: string): Promise<void>;

  listPrices(productId?: string): Promise<Price[]>;
  /** Apunta o cambia el precio. null = quitar el precio de ese supermercado. */
  setPrice(productId: string, storeId: string, priceCents: number | null): Promise<void>;

  exportAll(): Promise<ProductosExport>;
  importAll(data: ProductosExport): Promise<void>;
}
