/**
 * Tablas Dexie del módulo Lista de la compra. Prefijo obligatorio `compra_`.
 * Si cambias algo aquí, sube DB_VERSION en src/core/db/setup.ts.
 */
export const compraSchema = {
  compra_items: 'id, createdAt',
  compra_frequent: 'id, count',
};
