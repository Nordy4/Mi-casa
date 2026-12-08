import { Link } from 'react-router';
import { Sparkles, Star } from 'lucide-react';
import { Screen } from '@/core/components/Screen';
import { EmptyState } from '@/core/components/EmptyState';
import { formatMoney } from '@/core/lib/format';
import { useCatalog } from '../data/hooks';
import type { Recommendation } from '../data/types';
import { productosPaths } from '../paths';
import { ProductosTabs } from '../components/ProductosTabs';

function RecRow({ r, storeName }: { r: Recommendation; storeName: (id: string) => string }) {
  return (
    <li>
      <Link to={productosPaths.product(r.product.id)} className="flex min-h-12 items-center gap-2 py-2 active:opacity-70">
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            {r.reason === 'preferred' && <Star className="size-3.5 shrink-0 fill-accent text-accent" aria-label="Preferido" />}
            <span className="truncate">{r.product.name}</span>
            {r.product.format && <span className="shrink-0 text-xs text-muted">{r.product.format}</span>}
          </span>
          {r.cheapest && (
            <span className="block truncate text-xs text-muted">
              Más barato en {storeName(r.cheapest.storeId)}: {formatMoney(r.cheapest.priceCents)}
            </span>
          )}
        </span>
        <span className="num shrink-0">{r.priceCents !== null ? formatMoney(r.priceCents) : 'sin precio'}</span>
      </Link>
    </li>
  );
}

/**
 * Dónde comprar cada producto, agrupado por supermercado: el preferido si lo tiene (★) y, si no,
 * el más barato. Al final, los productos sin ningún precio.
 */
export function RecommendationsScreen() {
  const catalog = useCatalog();
  const stores = catalog?.stores ?? [];
  const recs = catalog?.recommendations ?? [];
  const names = new Map(stores.map((s) => [s.id, s.name]));
  const storeName = (id: string) => names.get(id) ?? '';

  const groups = stores
    .map((s) => ({ store: s, items: recs.filter((r) => r.storeId === s.id) }))
    .filter((g) => g.items.length > 0);
  const missing = recs.filter((r) => r.reason === 'none');
  // Lo que cuesta comprar en el preferido en vez de en el más barato.
  const extra = recs.reduce((s, r) => (r.cheapest && r.priceCents !== null ? s + r.priceCents - r.cheapest.priceCents : s), 0);

  return (
    <Screen title="Dónde comprar" subtitle="Productos" backTo="/" footer={<ProductosTabs />}>
      {catalog && recs.length === 0 && (
        <EmptyState icon={Sparkles} title="Sin recomendaciones">
          Añade productos y apunta sus precios en cada supermercado para saber dónde te conviene comprarlos.
        </EmptyState>
      )}

      {groups.length > 0 && (
        <p className="mb-4 text-sm text-muted">
          ★ = tu supermercado preferido para ese producto; el resto, donde está más barato.
          {extra > 0 && (
            <>
              {' '}
              Comprar en tus preferidos cuesta <span className="num text-text">{formatMoney(extra)}</span> más.
            </>
          )}
        </p>
      )}

      <div className="space-y-6">
        {groups.map(({ store, items }) => (
          <section key={store.id} className="card rounded-2xl px-4 pt-3 pb-1">
            <h2 className="flex items-baseline justify-between gap-2">
              <span className="font-display text-lg font-semibold">{store.name}</span>
              <span className="text-xs text-muted">
                {items.length} producto{items.length === 1 ? '' : 's'}
                {' · '}
                <span className="num">{formatMoney(items.reduce((s, r) => s + (r.priceCents ?? 0), 0))}</span>
              </span>
            </h2>
            <ul className="divide-y divide-border/60">
              {items.map((r) => (
                <RecRow key={r.product.id} r={r} storeName={storeName} />
              ))}
            </ul>
          </section>
        ))}

        {missing.length > 0 && (
          <section>
            <h2 className="mb-1 text-xs font-semibold tracking-[0.08em] text-muted uppercase">Sin precios todavía</h2>
            <ul className="divide-y divide-border/60">
              {missing.map((r) => (
                <li key={r.product.id}>
                  <Link to={productosPaths.product(r.product.id)} className="flex min-h-12 items-center py-2 text-muted active:opacity-70">
                    {r.product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Screen>
  );
}
