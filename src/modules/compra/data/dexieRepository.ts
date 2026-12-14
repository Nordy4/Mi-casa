import { db } from '@/core/db/db';
import { newId, nowIso } from '@/core/lib/ids';
import { guessByKeywords, normalizeName } from '../lib/guess';
import type { CompraRepository } from './repository';
import type { FrequentItem, ShoppingItem, ShoppingItemInput } from './types';

const items = () => db.table<ShoppingItem, string>('compra_items');
const frequent = () => db.table<FrequentItem, string>('compra_frequent');

function clean(input: ShoppingItemInput): ShoppingItemInput {
  const name = input.name.replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!name) throw new Error('Escribe el nombre del producto');
  return { name, quantity: input.quantity.trim().slice(0, 30), category: input.category };
}

/** Apunta (o actualiza) el producto como habitual con su última categoría. */
async function remember(input: ShoppingItemInput) {
  const id = normalizeName(input.name).slice(0, 100);
  const now = nowIso();
  const prev = await frequent().get(id);
  await frequent().put({
    id,
    name: input.name,
    category: input.category,
    count: (prev?.count ?? 0) + 1,
    lastUsedAt: now,
    createdAt: prev?.createdAt ?? now,
    updatedAt: now,
  });
}

export const dexieCompraRepository: CompraRepository = {
  async listItems() {
    return items().orderBy('createdAt').toArray();
  },

  async addItem(raw, addedBy) {
    const input = clean(raw);
    const key = normalizeName(input.name);
    await db.transaction('rw', items(), frequent(), async () => {
      const existing = (await items().toArray()).find((i) => !i.checked && normalizeName(i.name) === key);
      const now = nowIso();
      if (existing) {
        // Ya estaba pendiente: solo actualiza la cantidad si has puesto una nueva.
        if (input.quantity && input.quantity !== existing.quantity) {
          await items().update(existing.id, { quantity: input.quantity, updatedAt: now });
        }
      } else {
        await items().add({ id: newId(), ...input, checked: false, addedBy, createdAt: now, updatedAt: now });
      }
      await remember(input);
    });
  },

  async updateItem(id, raw) {
    const input = clean(raw);
    await db.transaction('rw', items(), frequent(), async () => {
      await items().update(id, { ...input, updatedAt: nowIso() });
      // Recuerda la categoría corregida para la próxima vez (sin sumar un uso).
      const f = await frequent().get(normalizeName(input.name).slice(0, 100));
      if (f && f.category !== input.category) await frequent().update(f.id, { category: input.category, updatedAt: nowIso() });
    });
  },

  async toggleItem(id) {
    const item = await items().get(id);
    if (item) await items().update(id, { checked: !item.checked, updatedAt: nowIso() });
  },

  async deleteItem(id) {
    await items().delete(id);
  },

  async checkAll() {
    const now = nowIso();
    const ids = (await items().toArray()).filter((i) => !i.checked).map((i) => i.id);
    await db.transaction('rw', items(), async () => {
      for (const id of ids) await items().update(id, { checked: true, updatedAt: now });
    });
  },

  async clearChecked() {
    const done = (await items().toArray()).filter((i) => i.checked).map((i) => i.id);
    await items().bulkDelete(done);
  },

  async listFrequent() {
    return (await frequent().toArray()).sort((a, b) => b.count - a.count || b.lastUsedAt.localeCompare(a.lastUsedAt));
  },

  async forgetFrequent(id) {
    await frequent().delete(id);
  },

  async guessCategory(name) {
    const f = await frequent().get(normalizeName(name).slice(0, 100));
    return f?.category ?? guessByKeywords(name);
  },

  async exportAll() {
    return { items: await items().toArray(), frequent: await frequent().toArray() };
  },

  async importAll(data) {
    await db.transaction('rw', items(), frequent(), async () => {
      await items().clear();
      await frequent().clear();
      await items().bulkAdd(data.items);
      await frequent().bulkAdd(data.frequent);
    });
  },
};
