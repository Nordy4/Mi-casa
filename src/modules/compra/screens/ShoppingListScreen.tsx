import { useMemo, useState } from 'react';
import { Check, Plus, ShoppingCart, X } from 'lucide-react';
import { Screen } from '@/core/components/Screen';
import { IconButton } from '@/core/components/Button';
import { EmptyState } from '@/core/components/EmptyState';
import { PersonDot } from '@/core/components/Person';
import { useDevicePerson } from '@/core/lib/person';
import { compraRepo, useFrequentItems, useShoppingItems } from '../data/hooks';
import { CATEGORIES, CATEGORY_LABEL, type FrequentItem, type ShoppingItem } from '../data/types';
import { normalizeName } from '../lib/guess';
import { ItemSheet } from '../components/ItemSheet';

/** "2 leche" / "leche x2" → nombre + cantidad. Solo números al principio o "xN" al final. */
function splitQuantity(text: string): { name: string; quantity: string } {
  const t = text.replace(/\s+/g, ' ').trim();
  const front = /^(\d+(?:[.,]\d+)?\s*(?:kg|g|l|ml|uds?)?)\s+(.+)$/i.exec(t);
  if (front) return { name: front[2], quantity: front[1] };
  const back = /^(.+?)\s+x\s?(\d+)$/i.exec(t);
  if (back) return { name: back[1], quantity: back[2] };
  return { name: t, quantity: '' };
}

/** Carrito lleno: mismo dibujo que `ShoppingCart` de lucide con la cesta rellena. */
function FullCartIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M5.12 7h16.31l-1.65 7.43a2 2 0 0 1-1.95 1.57H8.71a2 2 0 0 1-2-1.58Z" fill="currentColor" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </svg>
  );
}

function ItemRow({ item, onToggle, onEdit }: { item: ShoppingItem; onToggle: () => void; onEdit: () => void }) {
  return (
    <li className="flex items-center gap-1">
      <button
        type="button"
        role="checkbox"
        aria-checked={item.checked}
        aria-label={`${item.checked ? 'Sacar del carro' : 'Al carro'}: ${item.name}`}
        onClick={onToggle}
        className="grid size-11 shrink-0 place-items-center"
      >
        <span
          className={`grid size-6 place-items-center rounded-full border-2 ${
            item.checked ? 'border-accent bg-accent text-accent-ink' : 'border-muted/60'
          }`}
        >
          {item.checked && <Check className="size-4" strokeWidth={3} />}
        </span>
      </button>
      <button type="button" onClick={onEdit} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 py-2 text-left">
        <span className={`min-w-0 flex-1 truncate ${item.checked ? 'text-muted line-through' : ''}`}>{item.name}</span>
        {item.quantity && <span className="num shrink-0 text-sm text-muted">{item.quantity}</span>}
        <PersonDot person={item.addedBy} showName={false} className="shrink-0 pr-2" />
      </button>
    </li>
  );
}

/** Lista de la compra compartida: por pasillos, marcar al carro y vaciar lo comprado. */
export function ShoppingListScreen() {
  const items = useShoppingItems();
  const frequent = useFrequentItems();
  const person = useDevicePerson();
  const [text, setText] = useState('');
  const [editing, setEditing] = useState<ShoppingItem | null>(null);

  const pending = (items ?? []).filter((i) => !i.checked);
  const checked = (items ?? []).filter((i) => i.checked);
  const groups = CATEGORIES.map((c) => ({ ...c, items: pending.filter((i) => i.category === c.id) })).filter(
    (g) => g.items.length > 0,
  );

  const pendingNames = useMemo(() => new Set(pending.map((i) => normalizeName(i.name))), [pending]);

  // Mientras escribes: habituales que empiezan (o contienen) lo escrito. Si no: los más usados que faltan.
  const query = normalizeName(splitQuantity(text).name);
  const suggestions = (frequent ?? [])
    .filter((f) => !pendingNames.has(f.id))
    .filter((f) => !query || (f.id.includes(query) && f.id !== query))
    .sort((a, b) => (query ? Number(!b.id.startsWith(query)) - Number(!a.id.startsWith(query)) : 0))
    .slice(0, query ? 6 : 12);

  const add = async (name: string, quantity: string) => {
    if (!name.trim()) return;
    const category = await compraRepo.guessCategory(name);
    await compraRepo.addItem({ name, quantity, category }, person);
  };

  const addFrequent = (f: FrequentItem) => {
    void compraRepo.addItem({ name: f.name, quantity: '', category: f.category }, person);
    setText('');
  };

  return (
    <Screen
      title="Lista de la compra"
      subtitle={items ? `${pending.length} pendiente${pending.length === 1 ? '' : 's'}` : undefined}
      backTo="/"
      actions={
        // Carrito vacío → marca toda la lista; carrito lleno (hay algo marcado) → borra lo marcado.
        items &&
        items.length > 0 &&
        (checked.length > 0 ? (
          <IconButton
            label={`Quitar de la lista los ${checked.length} productos marcados`}
            onClick={() => void compraRepo.clearChecked()}
            className="text-accent!"
          >
            <FullCartIcon className="size-6" />
          </IconButton>
        ) : (
          <IconButton label="Marcar todos los productos" onClick={() => void compraRepo.checkAll()}>
            <ShoppingCart className="size-6" />
          </IconButton>
        ))
      }
      footer={
        <div className="space-y-1.5">
          {query && suggestions.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto px-1 pt-1">
              {suggestions.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => addFrequent(f)}
                  className="h-9 shrink-0 rounded-full bg-surface-2 px-3 text-sm active:bg-border"
                >
                  {f.name}
                </button>
              ))}
            </div>
          )}
          <form
            className="flex items-center gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              const { name, quantity } = splitQuantity(text);
              setText('');
              void add(name, quantity);
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Añadir… (p. ej. 2 leche)"
              aria-label="Añadir producto"
              enterKeyHint="done"
              maxLength={100}
              className="h-14 min-w-0 flex-1 rounded-2xl bg-bg px-4 outline-none placeholder:text-muted/60"
            />
            {text && (
              <IconButton label="Borrar texto" onClick={() => setText('')}>
                <X className="size-5" />
              </IconButton>
            )}
            <button
              type="submit"
              aria-label="Añadir"
              disabled={!text.trim()}
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-accent-ink active:bg-accent-strong disabled:opacity-40"
            >
              <Plus className="size-6" />
            </button>
          </form>
        </div>
      }
    >
      {items && items.length === 0 && (
        <EmptyState icon={ShoppingCart} title="La lista está vacía">
          Escribe abajo lo que falta en casa. Lo que añadas se recuerda para la próxima vez.
        </EmptyState>
      )}

      <div className="space-y-5">
        {groups.map((g) => (
          <section key={g.id}>
            <h2 className="mb-1 text-xs font-semibold tracking-[0.08em] text-muted uppercase">{g.label}</h2>
            <ul className="divide-y divide-border/60">
              {g.items.map((i) => (
                <ItemRow key={i.id} item={i} onToggle={() => void compraRepo.toggleItem(i.id)} onEdit={() => setEditing(i)} />
              ))}
            </ul>
          </section>
        ))}

        {checked.length > 0 && (
          <section>
            <h2 className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-muted uppercase">
              <ShoppingCart className="size-4" /> En el carro · {checked.length}
            </h2>
            <ul className="divide-y divide-border/60">
              {checked.map((i) => (
                <ItemRow key={i.id} item={i} onToggle={() => void compraRepo.toggleItem(i.id)} onEdit={() => setEditing(i)} />
              ))}
            </ul>
          </section>
        )}

        {!query && suggestions.length > 0 && (
          <section>
            <h2 className="mb-2 text-xs font-semibold tracking-[0.08em] text-muted uppercase">Añadir rápido</h2>
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => addFrequent(f)}
                  title={CATEGORY_LABEL[f.category]}
                  className="flex h-9 items-center gap-1 rounded-full border border-border px-3 text-sm text-muted active:bg-surface-2"
                >
                  <Plus className="size-3.5" /> {f.name}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      <ItemSheet
        item={editing}
        onSubmit={(input) => compraRepo.updateItem(editing!.id, input)}
        onDelete={() => {
          void compraRepo.deleteItem(editing!.id);
          setEditing(null);
        }}
        onClose={() => setEditing(null)}
      />
    </Screen>
  );
}
