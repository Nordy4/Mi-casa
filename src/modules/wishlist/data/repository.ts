import type { WishItem, WishItemInput, WishlistExport } from './types';

/**
 * Contrato de acceso a datos del módulo Wishlist.
 * Las pantallas no lo usan directamente: pasan por `hooks.ts`.
 */
export interface WishlistRepository {
  listItems(): Promise<WishItem[]>;
  addItem(input: WishItemInput): Promise<void>;
  updateItem(id: string, input: WishItemInput): Promise<void>;
  /** Marca como comprado (fecha YYYY-MM-DD) o vuelve a pendiente (null). */
  setBought(id: string, date: string | null): Promise<void>;
  deleteItem(id: string): Promise<void>;

  exportAll(): Promise<WishlistExport>;
  importAll(data: WishlistExport): Promise<void>;
}
