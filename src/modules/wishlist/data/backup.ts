import { isPerson } from '@/core/lib/person';
import { safeHttpUrl } from '@/core/lib/links';
import { wishlistRepo } from './hooks';
import { isPriority, isRoom, type WishItem, type WishlistExport } from './types';

/** Comprobación del formato antes de sustituir los datos. */
export function parseWishlistExport(data: unknown): WishlistExport {
  const list = (data as { items?: unknown } | null)?.items;
  if (!Array.isArray(list)) throw new Error('Copia de la Wishlist no válida: falta "items"');
  for (const i of list) {
    const ok = i && typeof i === 'object' && typeof i.id === 'string' && typeof i.title === 'string';
    if (!ok) throw new Error('Copia de la Wishlist no válida: elemento incompleto');
  }
  return {
    items: (list as WishItem[]).map((i) => ({
      ...i,
      title: i.title.slice(0, 200),
      // Fuera enlaces que no sean http(s) (p. ej. `javascript:` en una copia manipulada).
      url: safeHttpUrl(i.url) ?? '',
      imageUrl: safeHttpUrl(i.imageUrl),
      site: String(i.site ?? '').slice(0, 100),
      priceCents: typeof i.priceCents === 'number' && i.priceCents >= 0 ? i.priceCents : null,
      room: isRoom(i.room) ? i.room : 'general',
      priority: isPriority(i.priority) ? i.priority : 'medium',
      wantedBy: isPerson(i.wantedBy) || i.wantedBy === 'both' ? i.wantedBy : 'both',
      addedBy: isPerson(i.addedBy) ? i.addedBy : null,
      note: String(i.note ?? '').slice(0, 300),
      boughtAt: typeof i.boughtAt === 'string' ? i.boughtAt : null,
    })),
  };
}

export const wishlistData = {
  exportData: () => wishlistRepo.exportAll(),
  importData: (data: unknown) => wishlistRepo.importAll(parseWishlistExport(data)),
};
