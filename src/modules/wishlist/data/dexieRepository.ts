import { db, metaTable } from '@/core/db/db';
import { newId, nowIso } from '@/core/lib/ids';
import { safeHttpUrl } from '@/core/lib/links';
import { getChosenPerson } from '@/core/lib/person';
import { queueNotice } from '@/core/push/outbox';
import type { WishlistRepository } from './repository';
import type { WishItem, WishItemInput } from './types';

const items = () => db.table<WishItem, string>('wishlist_items');

/** Valida antes de guardar: enlaces solo http(s) (o vacío) y textos con longitud razonable. */
export function cleanWish(input: WishItemInput): WishItemInput {
  const rawUrl = input.url.trim();
  const url = rawUrl ? safeHttpUrl(rawUrl) : '';
  if (url === null) throw new Error('El enlace debe empezar por http:// o https://');
  const title = input.title.replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!title) throw new Error('Escribe qué quieres comprar');
  const price = input.priceCents;
  return {
    ...input,
    url,
    title,
    imageUrl: safeHttpUrl(input.imageUrl),
    site: input.site.trim().slice(0, 100),
    priceCents: price !== null && Number.isFinite(price) && price >= 0 ? Math.round(price) : null,
    note: input.note.trim().slice(0, 300),
  };
}

export const dexieWishlistRepository: WishlistRepository = {
  async listItems() {
    return items().orderBy('createdAt').reverse().toArray();
  },

  async addItem(input) {
    const now = nowIso();
    const id = newId();
    const wish = { id, ...cleanWish(input), addedBy: getChosenPerson(), boughtAt: null, createdAt: now, updatedAt: now };
    await db.transaction('rw', items(), metaTable(), async () => {
      await items().add(wish);
      await queueNotice('wishlist_items', id);
    });
  },

  async updateItem(id, input) {
    await items().update(id, { ...cleanWish(input), updatedAt: nowIso() });
  },

  async setBought(id, date) {
    await items().update(id, { boughtAt: date, updatedAt: nowIso() });
  },

  async deleteItem(id) {
    await items().delete(id);
  },

  async exportAll() {
    return { items: await items().toArray() };
  },

  async importAll(data) {
    await db.transaction('rw', items(), async () => {
      await items().clear();
      await items().bulkAdd(data.items);
    });
  },
};
