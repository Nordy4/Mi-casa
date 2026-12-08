import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Loader2, Sofa, Trash2 } from 'lucide-react';
import { Sheet } from '@/core/components/Sheet';
import { Field } from '@/core/components/Field';
import { Button } from '@/core/components/Button';
import { MoneyField } from '@/core/components/MoneyField';
import { ChipPicker } from '@/core/components/Chips';
import { PersonPicker } from '@/core/components/Person';
import { centsToInput, parseMoneyToCents } from '@/core/lib/format';
import { fetchLinkPreview, isHttpUrl, safeHttpUrl, siteOf } from '@/core/lib/links';
import { useDevicePerson } from '@/core/lib/person';
import {
  PRIORITIES,
  ROOMS,
  type Priority,
  type RoomId,
  type WantedBy,
  type WishItem,
  type WishItemInput,
} from '../data/types';

interface Props {
  open: boolean;
  /** Si se pasa, edita ese elemento. */
  item?: WishItem | null;
  /** Valores iniciales al añadir (p. ej. de un enlace compartido). */
  initial?: { url: string; title: string } | null;
  onSubmit: (input: WishItemInput) => void | Promise<void>;
  onDelete?: () => void;
  onClose: () => void;
}

/** Añadir o editar algo de la wishlist. Con enlace, busca nombre, foto y tienda (si hay sesión). */
export function WishSheet({ open, item, initial, onSubmit, onDelete, onClose }: Props) {
  const me = useDevicePerson();
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [site, setSite] = useState('');
  const [price, setPrice] = useState('');
  const [room, setRoom] = useState<RoomId>('general');
  const [priority, setPriority] = useState<Priority>('medium');
  const [wantedBy, setWantedBy] = useState<WantedBy>('both');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Si escribes el nombre a mano, la vista previa ya no lo pisa.
  const titleTouched = useRef(false);
  const lastFetched = useRef('');

  useEffect(() => {
    if (!open) return;
    titleTouched.current = !!item || !!initial?.title;
    lastFetched.current = item?.url ?? '';
    setUrl(item?.url ?? initial?.url ?? '');
    setTitle(item?.title ?? initial?.title ?? '');
    setImageUrl(item?.imageUrl ?? null);
    setSite(item?.site ?? '');
    setPrice(centsToInput(item?.priceCents));
    setRoom(item?.room ?? 'general');
    setPriority(item?.priority ?? 'medium');
    setWantedBy(item?.wantedBy ?? me);
    setNote(item?.note ?? '');
    setError(null);
  }, [open, item, initial, me]);

  // Vista previa al cambiar el enlace (con una pequeña espera mientras escribes).
  useEffect(() => {
    if (!open) return;
    const target = url.trim();
    if (!isHttpUrl(target) || target === lastFetched.current) return;
    const timer = setTimeout(async () => {
      lastFetched.current = target;
      setSite(siteOf(target));
      setLoading(true);
      const preview = await fetchLinkPreview(target);
      setLoading(false);
      if (!preview) return;
      if (preview.title && !titleTouched.current) setTitle(preview.title);
      if (safeHttpUrl(preview.image)) setImageUrl(safeHttpUrl(preview.image));
      if (preview.site) setSite(preview.site);
    }, 500);
    return () => clearTimeout(timer);
  }, [url, open]);

  const trimmedUrl = url.trim();
  const urlOk = trimmedUrl === '' || isHttpUrl(trimmedUrl);
  const cents = price.trim() ? parseMoneyToCents(price) : null;
  const priceOk = price.trim() === '' || cents !== null;
  const finalTitle = title.trim() || (trimmedUrl ? site || siteOf(trimmedUrl) : '');
  const valid = urlOk && priceOk && finalTitle !== '';
  const image = safeHttpUrl(imageUrl);

  return (
    <Sheet open={open} title={item ? 'Editar' : 'Añadir a la wishlist'} onClose={onClose}>
      <form
        className="max-h-[75vh] space-y-4 overflow-y-auto pb-1"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid) return;
          try {
            await onSubmit({
              title: finalTitle,
              url: trimmedUrl,
              imageUrl: trimmedUrl ? imageUrl : null,
              site: trimmedUrl ? site || siteOf(trimmedUrl) : '',
              priceCents: cents,
              room,
              priority,
              wantedBy,
              note,
            });
            onClose();
          } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
          }
        }}
      >
        <div className="flex items-center gap-3">
          <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-bg">
            {loading ? (
              <Loader2 className="size-6 animate-spin text-muted" />
            ) : image ? (
              <img src={image} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <Sofa className="size-7 text-muted" />
            )}
          </div>
          <p className="min-w-0 text-sm text-muted">
            {loading ? 'Buscando datos del producto…' : site || 'Pega un enlace (opcional) o escribe qué buscas'}
          </p>
        </div>

        <Field
          label="Enlace (opcional)"
          type="url"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
        />
        <Field
          label="Qué es"
          value={title}
          onChange={(e) => {
            titleTouched.current = true;
            setTitle(e.target.value);
          }}
          placeholder="p. ej. Lámpara de pie, sofá de 3 plazas"
          maxLength={200}
          autoFocus={!item && !initial?.url}
        />
        <MoneyField label="Precio aproximado (opcional)" value={price} onChange={setPrice} />
        <ChipPicker label="Estancia" options={[...ROOMS]} value={room} onChange={setRoom} />
        <ChipPicker label="Prioridad" options={PRIORITIES} value={priority} onChange={setPriority} />
        <PersonPicker label="Lo quiere" value={wantedBy} onChange={setWantedBy} allowBoth />
        <Field label="Nota (opcional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Medidas, color…" maxLength={300} />

        {error && <p className="rounded-xl bg-danger/15 px-3 py-2 text-sm text-danger">{error}</p>}

        <div className="flex gap-3 pt-1">
          {item && onDelete && (
            <Button variant="danger" size="lg" onClick={onDelete} aria-label="Borrar">
              <Trash2 className="size-5" />
            </Button>
          )}
          {item && safeHttpUrl(item.url) && (
            <a
              href={safeHttpUrl(item.url)!}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir enlace"
              className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-surface-2 text-text active:bg-border"
            >
              <ExternalLink className="size-5" />
            </a>
          )}
          <Button type="submit" size="lg" block disabled={!valid}>
            {item ? 'Guardar' : 'Añadir'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
