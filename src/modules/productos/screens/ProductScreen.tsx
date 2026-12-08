import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Pencil, Star, Store as StoreIcon } from 'lucide-react';
import { Screen } from '@/core/components/Screen';
import { Button, IconButton } from '@/core/components/Button';
import { ConfirmSheet } from '@/core/components/Sheet';
import { CATEGORY_LABEL } from '@/core/lib/categories';
import { formatMoney } from '@/core/lib/format';
import { productosRepo, useProduct } from '../data/hooks';
import type { Store } from '../data/types';
import { productosPaths } from '../paths';
import { PriceSheet } from '../components/PriceSheet';
import { ProductSheet } from '../components/ProductSheet';
import { StoresSheet } from '../components/StoresSheet';

/**
 * Ficha de un producto: su precio en cada supermercado (tocar para apuntarlo) y la estrella para
 * elegir el supermercado preferido, que manda en "Dónde comprar" aunque no sea el más barato.
 */
export function ProductScreen() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const data = useProduct(id);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pricing, setPricing] = useState<Store | null>(null);
  const [storesOpen, setStoresOpen] = useState(false);

  if (data === undefined) return <Screen title="" backTo={productosPaths.list}>{null}</Screen>;
  if (data === null) {
    return (
      <Screen title="Producto no encontrado" backTo={productosPaths.list}>
        <p className="text-muted">Este producto ya no existe.</p>
      </Screen>
    );
  }

  const { product, stores, prices, recommendation: rec } = data;
  const priceAt = new Map(prices.map((p) => [p.storeId, p.priceCents]));
  const withPrice = stores.filter((s) => priceAt.has(s.id));
  const minPrice = withPrice.length ? Math.min(...withPrice.map((s) => priceAt.get(s.id)!)) : null;
  const storeName = (sid: string | null) => stores.find((s) => s.id === sid)?.name ?? '';

  return (
    <Screen
      title={product.name}
      subtitle={[CATEGORY_LABEL[product.category], product.format].filter(Boolean).join(' · ')}
      backTo={productosPaths.list}
      actions={
        <IconButton label="Editar producto" onClick={() => setEditing(true)}>
          <Pencil className="size-5" />
        </IconButton>
      }
    >
      <section className="card rounded-2xl p-4">
        <p className="text-xs text-muted">Dónde comprarlo</p>
        {rec.storeId ? (
          <>
            <p className="mt-0.5 flex items-center gap-2 text-lg font-semibold">
              {rec.reason === 'preferred' && <Star className="size-4 fill-accent text-accent" />}
              {storeName(rec.storeId)}
              {rec.priceCents !== null && <span className="num text-accent">{formatMoney(rec.priceCents)}</span>}
            </p>
            <p className="mt-1 text-sm text-muted">
              {rec.reason === 'preferred'
                ? rec.cheapest
                  ? `Es tu preferido. Más barato en ${storeName(rec.cheapest.storeId)}: ${formatMoney(rec.cheapest.priceCents)}.`
                  : 'Es tu preferido.'
                : withPrice.length > 1
                  ? 'Es el más barato.'
                  : 'Es el único con precio apuntado.'}
            </p>
          </>
        ) : (
          <p className="mt-0.5 text-sm text-muted">Apunta su precio en algún supermercado.</p>
        )}
        {product.note && <p className="mt-3 text-sm whitespace-pre-wrap">{product.note}</p>}
      </section>

      <h2 className="mt-6 mb-1 text-xs font-semibold tracking-[0.08em] text-muted uppercase">Precio en cada supermercado</h2>
      {stores.length === 0 ? (
        <Button variant="secondary" block onClick={() => setStoresOpen(true)}>
          <StoreIcon className="size-4" /> Añadir supermercados
        </Button>
      ) : (
        <>
          <ul className="divide-y divide-border/60">
            {stores.map((s) => {
              const price = priceAt.get(s.id);
              const preferred = product.preferredStoreId === s.id;
              const cheapest = price !== undefined && price === minPrice && withPrice.length > 1;
              return (
                <li key={s.id} className="flex items-center gap-1">
                  <IconButton
                    label={preferred ? `Quitar ${s.name} como preferido` : `Marcar ${s.name} como preferido`}
                    aria-pressed={preferred}
                    onClick={() => void productosRepo.setPreferredStore(product.id, preferred ? null : s.id)}
                    className={preferred ? 'text-accent' : ''}
                  >
                    <Star className={`size-5 ${preferred ? 'fill-accent' : ''}`} />
                  </IconButton>
                  <button
                    type="button"
                    onClick={() => setPricing(s)}
                    className="flex min-h-14 min-w-0 flex-1 items-center gap-2 py-2 text-left"
                  >
                    <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                    {cheapest && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent">Más barato</span>}
                    {price !== undefined ? (
                      <span className="num shrink-0 font-semibold">{formatMoney(price)}</span>
                    ) : (
                      <span className="shrink-0 text-sm text-muted">Añadir precio</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted">
            Toca la estrella para elegir dónde prefieres comprarlo aunque no sea el más barato. Sin estrella se recomienda el más barato.
          </p>
        </>
      )}

      <PriceSheet
        target={pricing && { productName: product.name, storeName: pricing.name, priceCents: priceAt.get(pricing.id) ?? null }}
        onSubmit={(cents) => productosRepo.setPrice(product.id, pricing!.id, cents)}
        onClose={() => setPricing(null)}
      />
      <ProductSheet
        open={editing}
        product={product}
        onSubmit={(input) => productosRepo.updateProduct(product.id, input)}
        onDelete={() => {
          setEditing(false);
          setDeleting(true);
        }}
        onClose={() => setEditing(false)}
      />
      <ConfirmSheet
        open={deleting}
        title="¿Borrar este producto?"
        message={product.name}
        confirmLabel="Borrar"
        danger
        onConfirm={() => {
          void productosRepo.archiveProduct(product.id);
          navigate(productosPaths.list, { replace: true });
        }}
        onClose={() => setDeleting(false)}
      />
      <StoresSheet open={storesOpen} onClose={() => setStoresOpen(false)} />
    </Screen>
  );
}
