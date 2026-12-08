/**
 * Categorías de producto del hogar (pasillos del súper), en el orden en que se muestran.
 * Las comparten Lista de la compra y Productos.
 */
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
