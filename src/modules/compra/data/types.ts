import type { Person } from '@/core/lib/person';
import type { CategoryId } from '@/core/lib/categories';

// Pasillos del súper: compartidos con Productos (core/lib/categories.ts).
export { CATEGORIES, CATEGORY_LABEL, isCategory, type CategoryId } from '@/core/lib/categories';

/** Un producto de la lista de la compra. */
export interface ShoppingItem {
  id: string;
  name: string;
  /** Texto libre: "2", "1 kg", "pack de 6"… ('' = sin cantidad). */
  quantity: string;
  category: CategoryId;
  /** true = ya está en el carro. */
  checked: boolean;
  addedBy: Person;
  createdAt: string;
  updatedAt: string;
}

export interface ShoppingItemInput {
  name: string;
  quantity: string;
  category: CategoryId;
}

/**
 * Producto habitual: se apunta cada vez que se añade algo a la lista. Sirve para sugerir mientras
 * escribes, para recordar su categoría y para "Añadir rápido". Id = nombre normalizado, así el
 * mismo producto es la misma fila en todos los dispositivos.
 */
export interface FrequentItem {
  id: string;
  name: string;
  category: CategoryId;
  count: number;
  lastUsedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompraExport {
  items: ShoppingItem[];
  frequent: FrequentItem[];
}
