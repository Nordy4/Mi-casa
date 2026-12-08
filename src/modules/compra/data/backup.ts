import { isPerson } from '@/core/lib/person';
import { compraRepo } from './hooks';
import { isCategory, type CompraExport, type FrequentItem, type ShoppingItem } from './types';

/** Comprobación del formato antes de sustituir los datos. */
export function parseCompraExport(data: unknown): CompraExport {
  const d = data as { items?: unknown; frequent?: unknown } | null;
  if (!Array.isArray(d?.items)) throw new Error('Copia de la Lista de la compra no válida: falta "items"');
  const frequent = Array.isArray(d.frequent) ? d.frequent : [];
  for (const i of d.items) {
    const ok = i && typeof i === 'object' && typeof i.id === 'string' && typeof i.name === 'string';
    if (!ok) throw new Error('Copia de la Lista de la compra no válida: producto incompleto');
  }
  for (const f of frequent) {
    const ok = f && typeof f === 'object' && typeof f.id === 'string' && typeof f.name === 'string';
    if (!ok) throw new Error('Copia de la Lista de la compra no válida: habitual incompleto');
  }
  return {
    items: (d.items as ShoppingItem[]).map((i) => ({
      ...i,
      name: i.name.slice(0, 80),
      quantity: String(i.quantity ?? '').slice(0, 30),
      category: isCategory(i.category) ? i.category : 'otros',
      checked: !!i.checked,
      addedBy: isPerson(i.addedBy) ? i.addedBy : 'me',
    })),
    frequent: (frequent as FrequentItem[]).map((f) => ({
      ...f,
      name: f.name.slice(0, 80),
      category: isCategory(f.category) ? f.category : 'otros',
      count: Number.isFinite(f.count) ? f.count : 1,
    })),
  };
}

export const compraData = {
  exportData: () => compraRepo.exportAll(),
  importData: (data: unknown) => compraRepo.importAll(parseCompraExport(data)),
};
