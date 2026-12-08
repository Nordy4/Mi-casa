import { Gift, Sofa } from 'lucide-react';
import { WidgetCard, WidgetEmpty } from '@/core/components/WidgetCard';
import { formatMoney } from '@/core/lib/format';
import { safeHttpUrl } from '@/core/lib/links';
import { useWishItems } from '../data/hooks';
import { PRIORITY_ORDER } from '../data/types';

/** Tarjeta del Panel: cuántas cosas quedan, el total estimado y las más urgentes con foto. */
export function WishlistWidget() {
  const items = useWishItems();
  const pending = (items ?? [])
    .filter((i) => !i.boughtAt)
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || b.createdAt.localeCompare(a.createdAt));
  const total = pending.reduce((sum, i) => sum + (i.priceCents ?? 0), 0);

  return (
    <WidgetCard icon={Gift} title="Wishlist" to="/wishlist">
      <span className="text-xs text-muted lg:text-[13px]">
        {pending.length} pendiente{pending.length === 1 ? '' : 's'}
        {total > 0 && <> · <span className="num text-text">{formatMoney(total)}</span></>}
      </span>
      {items && pending.length === 0 ? (
        <WidgetEmpty>Comparte un enlace desde cualquier tienda para guardarlo.</WidgetEmpty>
      ) : (
        <ul className="grid grid-cols-2 gap-2 lg:grid-cols-3 lg:gap-2.5">
          {pending.slice(0, 3).map((p, i) => {
            const image = safeHttpUrl(p.imageUrl);
            return (
              <li key={p.id} className={`min-w-0 ${i === 2 ? 'hidden lg:block' : ''}`}>
                <span className="flex flex-col gap-1">
                  <span className="grid aspect-square place-items-center overflow-hidden rounded-[10px] bg-[#f4f4f6] text-[#6b6b78] lg:rounded-xl">
                    {image ? (
                      <img src={image} alt="" loading="lazy" className="size-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Sofa className="size-6" />
                    )}
                  </span>
                  <span className="truncate text-[11px] lg:text-xs">{p.title}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </WidgetCard>
  );
}
