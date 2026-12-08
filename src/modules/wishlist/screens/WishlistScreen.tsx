import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Check, ExternalLink, Gift, Plus, RotateCcw, Sofa } from 'lucide-react';
import { Screen } from '@/core/components/Screen';
import { Button, IconButton } from '@/core/components/Button';
import { EmptyState } from '@/core/components/EmptyState';
import { ConfirmSheet } from '@/core/components/Sheet';
import { FilterChips } from '@/core/components/Chips';
import { PersonDot } from '@/core/components/Person';
import { formatDateShort, formatMoney, todayKey } from '@/core/lib/format';
import { extractUrl, safeHttpUrl } from '@/core/lib/links';
import { useWishItems, wishlistRepo } from '../data/hooks';
import { PRIORITY_ORDER, ROOM_LABEL, ROOMS, type RoomId, type WishItem } from '../data/types';
import { WishSheet } from '../components/WishSheet';

const PRIORITY_TAG: Record<WishItem['priority'], { text: string; className: string } | null> = {
  high: { text: 'Urgente', className: 'bg-amber-400/15 text-amber-300' },
  medium: null,
  low: { text: 'Algún día', className: 'bg-surface-2 text-muted' },
};

function WishRow({ item, onEdit, onToggleBought }: { item: WishItem; onEdit: () => void; onToggleBought: () => void }) {
  const image = safeHttpUrl(item.imageUrl);
  const href = safeHttpUrl(item.url);
  const tag = item.boughtAt ? null : PRIORITY_TAG[item.priority];
  return (
    <li className="flex items-center gap-3 py-3">
      <button type="button" onClick={onEdit} className="flex min-w-0 flex-1 items-center gap-3 text-left active:opacity-70">
        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface">
          {image ? (
            <img src={image} alt="" loading="lazy" className="size-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <Sofa className="size-6 text-muted" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`line-clamp-2 leading-snug font-semibold ${item.boughtAt ? 'text-muted' : ''}`}>{item.title}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
            {item.priceCents !== null && <span className="num text-text">{formatMoney(item.priceCents)}</span>}
            <span>{ROOM_LABEL[item.room]}</span>
            {item.wantedBy !== 'both' && <PersonDot person={item.wantedBy} showName={false} />}
            {tag && <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tag.className}`}>{tag.text}</span>}
            {item.boughtAt && <span>Comprado el {formatDateShort(item.boughtAt)}</span>}
          </span>
        </span>
      </button>
      {href && !item.boughtAt && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Abrir enlace de ${item.title}`}
          className="grid size-10 shrink-0 place-items-center rounded-full text-muted active:bg-surface-2"
        >
          <ExternalLink className="size-4" />
        </a>
      )}
      <IconButton
        label={item.boughtAt ? `Volver a pendiente: ${item.title}` : `Marcar como comprado: ${item.title}`}
        onClick={onToggleBought}
        className="size-10"
      >
        {item.boughtAt ? <RotateCcw className="size-4" /> : <Check className="size-5" />}
      </IconButton>
    </li>
  );
}

type Tab = 'pending' | 'bought';

/** Wishlist de la casa: lo que queremos comprar, por estancia y prioridad. Recibe enlaces compartidos. */
export function WishlistScreen() {
  const items = useWishItems();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>('pending');
  const [room, setRoom] = useState<RoomId | 'all'>('all');
  const [adding, setAdding] = useState<{ url: string; title: string } | null>(null);
  const [editing, setEditing] = useState<WishItem | null>(null);
  const [deleting, setDeleting] = useState<WishItem | null>(null);

  // Enlace compartido (Android → Compartir → Mi casa): ?url=&title=&text=
  useEffect(() => {
    const shared = params.get('url') || params.get('text') || params.get('title');
    if (!shared) return;
    const text = params.get('text') ?? '';
    const url = (params.get('url') || extractUrl(text) || extractUrl(params.get('title')) || '').trim();
    const title = (params.get('title') || text.replace(url, '')).replace(/\s+/g, ' ').trim();
    setAdding({ url, title });
    setParams({}, { replace: true });
  }, [params, setParams]);

  const all = items ?? [];
  const inTab = all.filter((i) => (tab === 'pending' ? !i.boughtAt : !!i.boughtAt));
  const roomsInUse = ROOMS.filter((r) => inTab.some((i) => i.room === r.id));
  const shown = inTab
    .filter((i) => room === 'all' || i.room === room)
    .sort((a, b) =>
      tab === 'pending'
        ? PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || b.createdAt.localeCompare(a.createdAt)
        : (b.boughtAt ?? '').localeCompare(a.boughtAt ?? ''),
    );
  const total = shown.reduce((sum, i) => sum + (i.priceCents ?? 0), 0);
  const withoutPrice = shown.filter((i) => i.priceCents === null).length;

  useEffect(() => {
    if (room !== 'all' && !roomsInUse.some((r) => r.id === room)) setRoom('all');
  }, [room, roomsInUse]);

  return (
    <Screen
      title="Wishlist"
      subtitle="Lo que queremos para la casa"
      backTo="/"
      footer={
        <Button size="lg" block onClick={() => setAdding({ url: '', title: '' })}>
          <Plus className="size-5" /> Añadir
        </Button>
      }
    >
      <div className="mb-3 flex gap-1 rounded-xl bg-surface p-1" role="tablist" aria-label="Estado">
        {(
          [
            ['pending', `Pendiente · ${all.filter((i) => !i.boughtAt).length}`],
            ['bought', `Comprado · ${all.filter((i) => i.boughtAt).length}`],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`h-10 flex-1 rounded-lg text-sm font-semibold ${tab === id ? 'bg-surface-2 text-text' : 'text-muted'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {roomsInUse.length > 1 && (
        <FilterChips
          label="Estancia"
          value={room}
          onChange={setRoom}
          options={[{ id: 'all' as const, label: 'Todas' }, ...roomsInUse]}
        />
      )}

      {shown.length > 0 && (
        <p className="mt-3 text-sm text-muted">
          {tab === 'pending' ? 'Total estimado' : 'Gastado'}: <span className="num font-semibold text-text">{formatMoney(total)}</span>
          {withoutPrice > 0 && ` · ${withoutPrice} sin precio`}
        </p>
      )}

      {items && shown.length === 0 && (
        <EmptyState icon={Gift} title={tab === 'pending' ? 'Nada en la wishlist' : 'Aún no habéis comprado nada'}>
          {tab === 'pending' &&
            'Desde la tienda pulsa Compartir → Mi casa, o añade algo con el botón de abajo (el enlace es opcional).'}
        </EmptyState>
      )}

      {shown.length > 0 && (
        <ul className="mt-1 divide-y divide-border/60 border-b border-border/60">
          {shown.map((i) => (
            <WishRow
              key={i.id}
              item={i}
              onEdit={() => setEditing(i)}
              onToggleBought={() => void wishlistRepo.setBought(i.id, i.boughtAt ? null : todayKey())}
            />
          ))}
        </ul>
      )}

      <WishSheet
        open={adding !== null}
        initial={adding}
        onSubmit={(input) => wishlistRepo.addItem(input)}
        onClose={() => setAdding(null)}
      />
      <WishSheet
        open={editing !== null}
        item={editing}
        onSubmit={(input) => wishlistRepo.updateItem(editing!.id, input)}
        onDelete={() => {
          setDeleting(editing);
          setEditing(null);
        }}
        onClose={() => setEditing(null)}
      />
      <ConfirmSheet
        open={deleting !== null}
        title="¿Borrar de la wishlist?"
        message={deleting?.title}
        confirmLabel="Borrar"
        danger
        onConfirm={() => deleting && void wishlistRepo.deleteItem(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </Screen>
  );
}
