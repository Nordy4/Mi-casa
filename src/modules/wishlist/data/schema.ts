/**
 * Tablas Dexie del módulo Wishlist. Prefijo obligatorio `wishlist_`.
 * Si cambias algo aquí, sube DB_VERSION en src/core/db/setup.ts.
 */
export const wishlistSchema = {
  wishlist_items: 'id, createdAt',
};
