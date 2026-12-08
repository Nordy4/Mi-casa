/**
 * Tablas Dexie del módulo Productos. Prefijo obligatorio `productos_`.
 * Si cambias algo aquí, sube DB_VERSION en src/core/db/setup.ts.
 */
export const productosSchema = {
  productos_stores: 'id',
  productos_products: 'id',
  productos_prices: 'id, productId, storeId',
};
