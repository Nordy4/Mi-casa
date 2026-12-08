import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Package, Plus, Search, Star, Store as StoreIcon } from 'lucide-react';
import { Screen } from '@/core/components/Screen';
import { Button, IconButton } from '@/core/components/Button';
import { EmptyState } from '@/core/components/EmptyState';
import { FilterChips } from '@/core/components/Chips';
import { CATEGORIES, type CategoryId } from '@/core/lib/categories';
import { formatMoney } from '@/core/lib/format';
import { productosRepo, useCatalog } from '../data/hooks';
import { productosPaths } from '../paths';
import { ProductSheet } from '../components/ProductSheet';
import { ProductosTabs } from '../components/ProductosTabs';
import { StoresSheet } from '../components/StoresSheet';

const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Catálogo de productos de casa con el mejor sitio para comprar cada uno. */
export function ProductsScreen() {
  const catalog = useCatalog();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [adding, setAdding] = useState(false);
  const [storesOpen, setStoresOpen] = useState(false);

  const stores = catalog?.stores ?? [];
  const storeName = new Map(stores.map((s) => [s.id, s.name]));
  const recs = catalog?.recommendations ?? [];
  const usedCategories = CATEGORIES.filter((c) => recs.some((r) => r.product.category === c.id));
  const q = normalize(query.trim());
  const shown = recs.filter(
    (r) => (category === 'all' || r.product.category === category) && (!q || normalize(r.product.name).includes(q)),
  );

  return (
    <Screen
      title="Productos"
      subtitle={catalog ? `${recs.length} productos · ${stores.length} supermercados` : undefined}
      backTo="/"
      actions={
        <IconButton label="Supermercados" onClick={() => setStoresOpen(true)}>
          <StoreIcon className="size-5" />
        </IconButton>
      }
      footer={
        <div className="space-y-1.5">
          <Button size="lg" block onClick={() => setAdding(true)}>
            <Plus className="size-5" /> Añadir producto
          </Button>
          <ProductosTabs />
        </div>
      }
    >
      {catalog && stores.length === 0 && (
        <button
          type="button"
          onClick={() => setStoresOpen(true)}
          className="mb-4 flex w-full items-center gap-3 rounded-2xl bg-accent/10 p-4 text-left text-sm text-accent"
        >
          <StoreIcon className="size-5 shrink-0" />
          Primero añade los supermercados donde compras (Mercadona, Lidl…).
        </button>
      )}

      {recs.length > 0 && (
        <div className="mb-3 space-y-2">
          <label className="flex h-11 items-center gap-2 rounded-xl bg-surface px-3 focus-within:ring-1 focus-within:ring-accent">
            <Search className="size-4 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar producto"
              aria-label="Buscar producto"
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted/60"
            />
          </label>
          {usedCategories.length > 1 && (
            <FilterChips
              label="Categoría"
              value={category}
              onChange={setCategory}
              options={[{ id: 'all' as const, label: 'Todas' }, ...usedCategories]}
            />
          )}
        </div>
      )}

      {catalog && recs.length === 0 && (
        <EmptyState icon={Package} title="Aún no hay productos">
          Añade lo que compras habitualmente y apunta su precio en cada supermercado.
        </EmptyState>
      )}

      {recs.length > 0 && shown.length === 0 && <p className="py-6 text-center text-sm text-muted">Nada coincide con la búsqueda.</p>}

      <ul className="divide-y divide-border/60">
        {shown.map((r) => (
          <li key={r.product.id}>
            <Link to={productosPaths.product(r.product.id)} className="flex min-h-14 items-center gap-3 py-2 active:opacity-70">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{r.product.name}</span>
                {r.product.format && <span className="block truncate text-xs text-muted">{r.product.format}</span>}
              </span>
              {r.storeId ? (
                <span className="flex shrink-0 flex-col items-end">
                  <span className="num font-semibold">{r.priceCents !== null ? formatMoney(r.priceCents) : '–'}</span>
                  <span className="flex items-center gap-1 text-xs text-muted">
                    {r.reason === 'preferred' && <Star className="size-3 fill-accent text-accent" aria-label="Preferido" />}
                    {storeName.get(r.storeId)}
                  </span>
                </span>
              ) : (
                <span className="shrink-0 text-xs text-muted">Sin precios</span>
              )}
            </Link>
          </li>
        ))}
      </ul>

      <ProductSheet
        open={adding}
        onSubmit={async (input) => {
          const id = await productosRepo.addProduct(input);
          navigate(productosPaths.product(id));
        }}
        onClose={() => setAdding(false)}
      />
      <StoresSheet open={storesOpen} onClose={() => setStoresOpen(false)} />
    </Screen>
  );
}
