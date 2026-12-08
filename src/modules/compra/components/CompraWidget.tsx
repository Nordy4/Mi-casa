import { ShoppingCart } from 'lucide-react';
import { WidgetCard, WidgetEmpty, WidgetRows, WidgetStat } from '@/core/components/WidgetCard';
import { useShoppingItems } from '../data/hooks';

/** Tarjeta del Panel: cuántos productos faltan y los primeros de la lista. */
export function CompraWidget() {
  const items = useShoppingItems();
  const pending = (items ?? []).filter((i) => !i.checked);

  return (
    <WidgetCard icon={ShoppingCart} title="Compra" to="/compra">
      <WidgetStat label="Pendientes" value={pending.length} />
      {items && pending.length === 0 ? (
        <WidgetEmpty>No falta nada en casa.</WidgetEmpty>
      ) : (
        <WidgetRows
          rows={pending.slice(0, 3).map((i) => ({ key: i.id, label: i.name, value: i.quantity }))}
        />
      )}
    </WidgetCard>
  );
}

export function useCompraBadge() {
  const items = useShoppingItems();
  const n = (items ?? []).filter((i) => !i.checked).length;
  return n ? { text: String(n) } : null;
}
