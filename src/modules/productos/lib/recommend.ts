import type { Price, Product, Recommendation, Store } from '../data/types';

/**
 * Dónde comprar cada producto:
 * - Si tiene supermercado preferido (y sigue existiendo), ese, aunque no sea el más barato.
 * - Si no, el más barato entre los supermercados con precio (empate: el primero en el orden).
 * - Sin precios ni preferido: sin recomendación.
 */
export function recommend(products: Product[], stores: Store[], prices: Price[]): Recommendation[] {
  const active = new Map(stores.filter((s) => !s.archivedAt).map((s) => [s.id, s]));
  return products.map((product) => {
    const own = prices
      .filter((p) => p.productId === product.id && active.has(p.storeId))
      .sort((a, b) => a.priceCents - b.priceCents || active.get(a.storeId)!.order - active.get(b.storeId)!.order);
    const cheapest = own[0] ?? null;
    const preferred = product.preferredStoreId && active.has(product.preferredStoreId) ? product.preferredStoreId : null;

    if (preferred) {
      const at = own.find((p) => p.storeId === preferred) ?? null;
      const other = cheapest && cheapest.storeId !== preferred && (!at || cheapest.priceCents < at.priceCents);
      return {
        product,
        storeId: preferred,
        priceCents: at?.priceCents ?? null,
        reason: 'preferred',
        cheapest: other ? { storeId: cheapest.storeId, priceCents: cheapest.priceCents } : null,
      };
    }
    if (cheapest) {
      return { product, storeId: cheapest.storeId, priceCents: cheapest.priceCents, reason: 'cheapest', cheapest: null };
    }
    return { product, storeId: null, priceCents: null, reason: 'none', cheapest: null };
  });
}
