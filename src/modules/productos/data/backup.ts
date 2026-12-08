import { isCategory } from '@/core/lib/categories';
import { productosRepo } from './hooks';
import { priceId, type Price, type Product, type ProductosExport, type Store } from './types';

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';

/** Comprobación del formato antes de sustituir los datos. */
export function parseProductosExport(data: unknown): ProductosExport {
  const d = data as { stores?: unknown; products?: unknown; prices?: unknown } | null;
  if (!Array.isArray(d?.stores) || !Array.isArray(d.products) || !Array.isArray(d.prices)) {
    throw new Error('Copia de Productos no válida: faltan "stores", "products" o "prices"');
  }
  for (const s of d.stores) {
    if (!(isObj(s) && typeof s.id === 'string' && typeof s.name === 'string')) {
      throw new Error('Copia de Productos no válida: supermercado incompleto');
    }
  }
  for (const p of d.products) {
    if (!(isObj(p) && typeof p.id === 'string' && typeof p.name === 'string')) {
      throw new Error('Copia de Productos no válida: producto incompleto');
    }
  }
  for (const p of d.prices) {
    const ok = isObj(p) && typeof p.productId === 'string' && typeof p.storeId === 'string' && typeof p.priceCents === 'number';
    if (!ok) throw new Error('Copia de Productos no válida: precio incompleto');
  }
  return {
    stores: (d.stores as Store[]).map((s, i) => ({
      ...s,
      name: s.name.slice(0, 40),
      order: typeof s.order === 'number' ? s.order : i,
      archivedAt: s.archivedAt ?? null,
    })),
    products: (d.products as Product[]).map((p) => ({
      ...p,
      name: p.name.slice(0, 80),
      category: isCategory(p.category) ? p.category : 'otros',
      format: String(p.format ?? '').slice(0, 30),
      preferredStoreId: typeof p.preferredStoreId === 'string' ? p.preferredStoreId : null,
      note: String(p.note ?? '').slice(0, 200),
      archivedAt: p.archivedAt ?? null,
    })),
    prices: (d.prices as Price[])
      .filter((p) => Number.isInteger(p.priceCents) && p.priceCents >= 0)
      .map((p) => ({ ...p, id: priceId(p.productId, p.storeId) })),
  };
}

export const productosData = {
  exportData: () => productosRepo.exportAll(),
  importData: (data: unknown) => productosRepo.importAll(parseProductosExport(data)),
};
