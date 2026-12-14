import type { Person } from '@/core/lib/person';
import type { CategoryId, CompraExport, FrequentItem, ShoppingItem, ShoppingItemInput } from './types';

/**
 * Contrato de acceso a datos del módulo Lista de la compra.
 * Las pantallas no lo usan directamente: pasan por `hooks.ts`.
 */
export interface CompraRepository {
  /** Toda la lista (pendientes y en el carro), por orden de alta. */
  listItems(): Promise<ShoppingItem[]>;
  /** Añade a la lista y apunta el producto como habitual. Si ya está pendiente, no lo duplica. */
  addItem(input: ShoppingItemInput, addedBy: Person): Promise<void>;
  updateItem(id: string, input: ShoppingItemInput): Promise<void>;
  toggleItem(id: string): Promise<void>;
  deleteItem(id: string): Promise<void>;
  /** Marca toda la lista como "en el carro". */
  checkAll(): Promise<void>;
  /** Borra de la lista todo lo que ya está en el carro. */
  clearChecked(): Promise<void>;

  /** Habituales, de más a menos usados. */
  listFrequent(): Promise<FrequentItem[]>;
  forgetFrequent(id: string): Promise<void>;
  /** Categoría recordada para ese nombre, o una deducida por palabras clave. */
  guessCategory(name: string): Promise<CategoryId>;

  exportAll(): Promise<CompraExport>;
  importAll(data: CompraExport): Promise<void>;
}
