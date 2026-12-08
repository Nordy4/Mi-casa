import type { Person } from '@/core/lib/person';

/** Pasillos del súper, en el orden en que se muestran en la lista. */
export const CATEGORIES = [
  { id: 'fruta', label: 'Fruta y verdura' },
  { id: 'carne', label: 'Carne y pescado' },
  { id: 'lacteos', label: 'Lácteos y huevos' },
  { id: 'pan', label: 'Panadería' },
  { id: 'despensa', label: 'Despensa' },
  { id: 'congelados', label: 'Congelados' },
  { id: 'bebidas', label: 'Bebidas' },
  { id: 'limpieza', label: 'Limpieza' },
  { id: 'higiene', label: 'Higiene' },
  { id: 'otros', label: 'Otros' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<CategoryId, string>;

export function isCategory(v: unknown): v is CategoryId {
  return CATEGORIES.some((c) => c.id === v);
}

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
