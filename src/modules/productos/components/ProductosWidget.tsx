import { Package } from 'lucide-react';
import { WidgetCard, WidgetEmpty, WidgetRows } from '@/core/components/WidgetCard';
import { useCatalog } from '../data/hooks';
import { productosPaths } from '../paths';

/** Tarjeta del Panel: cuántos productos tocan en cada supermercado según la recomendación. */
export function ProductosWidget() {
  const catalog = useCatalog();
  const recs = catalog?.recommendations ?? [];
  const rows = (catalog?.stores ?? [])
    .map((s) => ({ key: s.id, label: s.name, count: recs.filter((r) => r.storeId === s.id).length }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return (
    <WidgetCard icon={Package} title="Productos" to={productosPaths.recommendations}>
      <span className="text-xs text-muted lg:text-[13px]">
        {recs.length} producto{recs.length === 1 ? '' : 's'}
      </span>
      {catalog && rows.length === 0 ? (
        <WidgetEmpty>Apunta precios por supermercado para saber dónde comprar.</WidgetEmpty>
      ) : (
        <WidgetRows rows={rows.map((r) => ({ key: r.key, label: r.label, value: r.count }))} />
      )}
    </WidgetCard>
  );
}
