import { db } from '@/core/db/db';
import { newId, nowIso } from '@/core/lib/ids';
import type { ProductosRepository } from './repository';
import { priceId, type Price, type Product, type ProductInput, type Store } from './types';

const stores = () => db.table<Store, string>('productos_stores');
const products = () => db.table<Product, string>('productos_products');
const prices = () => db.table<Price, string>('productos_prices');

const cleanName = (name: string, max: number) => name.replace(/\s+/g, ' ').trim().slice(0, max);

function cleanProduct(input: ProductInput): ProductInput {
  const name = cleanName(input.name, 80);
  if (!name) throw new Error('Escribe el nombre del producto');
  return { name, category: input.category, format: input.format.trim().slice(0, 30), note: input.note.trim().slice(0, 200) };
}

async function activeStores() {
  return (await stores().toArray()).filter((s) => !s.archivedAt).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export const dexieProductosRepository: ProductosRepository = {
  // ---------- Supermercados ----------
  listStores: activeStores,

  async addStore(raw) {
    const name = cleanName(raw, 40);
    if (!name) throw new Error('Escribe el nombre del supermercado');
    const list = await activeStores();
    if (list.some((s) => s.name.toLowerCase() === name.toLowerCase())) throw new Error('Ese supermercado ya está');
    const now = nowIso();
    const order = list.reduce((max, s) => Math.max(max, s.order), -1) + 1;
    await stores().add({ id: newId(), name, order, archivedAt: null, createdAt: now, updatedAt: now });
  },

  async renameStore(id, raw) {
    const name = cleanName(raw, 40);
    if (name) await stores().update(id, { name, updatedAt: nowIso() });
  },

  async moveStore(id, dir) {
    const list = await activeStores();
    const i = list.findIndex((s) => s.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    // Reescribe el orden de todos (0, 1, 2…) con los dos intercambiados: robusto aunque haya empates.
    [list[i], list[j]] = [list[j], list[i]];
    const now = nowIso();
    await db.transaction('rw', stores(), async () => {
      for (const [order, s] of list.entries()) if (s.order !== order) await stores().update(s.id, { order, updatedAt: now });
    });
  },

  async archiveStore(id) {
    const now = nowIso();
    await db.transaction('rw', stores(), products(), async () => {
      await stores().update(id, { archivedAt: now, updatedAt: now });
      const prefer = (await products().toArray()).filter((p) => p.preferredStoreId === id);
      for (const p of prefer) await products().update(p.id, { preferredStoreId: null, updatedAt: now });
    });
  },

  // ---------- Productos ----------
  async listProducts() {
    return (await products().toArray()).filter((p) => !p.archivedAt).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  },

  async getProduct(id) {
    return products().get(id);
  },

  async addProduct(input) {
    const now = nowIso();
    const id = newId();
    await products().add({ id, ...cleanProduct(input), preferredStoreId: null, archivedAt: null, createdAt: now, updatedAt: now });
    return id;
  },

  async updateProduct(id, input) {
    await products().update(id, { ...cleanProduct(input), updatedAt: nowIso() });
  },

  async setPreferredStore(productId, storeId) {
    await products().update(productId, { preferredStoreId: storeId, updatedAt: nowIso() });
  },

  async archiveProduct(id) {
    const now = nowIso();
    await products().update(id, { archivedAt: now, updatedAt: now });
  },

  // ---------- Precios ----------
  async listPrices(productId) {
    return productId ? prices().where('productId').equals(productId).toArray() : prices().toArray();
  },

  async setPrice(productId, storeId, priceCents) {
    const id = priceId(productId, storeId);
    if (priceCents === null) {
      await prices().delete(id);
      return;
    }
    if (!Number.isInteger(priceCents) || priceCents < 0) throw new Error('Precio no válido');
    const now = nowIso();
    const prev = await prices().get(id);
    await prices().put({ id, productId, storeId, priceCents, createdAt: prev?.createdAt ?? now, updatedAt: now });
  },

  async exportAll() {
    return { stores: await stores().toArray(), products: await products().toArray(), prices: await prices().toArray() };
  },

  async importAll(data) {
    await db.transaction('rw', stores(), products(), prices(), async () => {
      await Promise.all([stores().clear(), products().clear(), prices().clear()]);
      await stores().bulkAdd(data.stores);
      await products().bulkAdd(data.products);
      await prices().bulkAdd(data.prices);
    });
  },
};
