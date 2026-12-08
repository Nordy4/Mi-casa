import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { Sheet, ConfirmSheet } from '@/core/components/Sheet';
import { IconButton } from '@/core/components/Button';
import { productosRepo, useStores } from '../data/hooks';
import type { Store } from '../data/types';

/** Gestionar supermercados: añadir, renombrar (tocando el nombre), ordenar y borrar. */
export function StoresSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const stores = useStores() ?? [];
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Store | null>(null);

  const add = async () => {
    // Se vacía al momento (si escribes otro enseguida no se junta con el anterior); si falla, vuelve.
    const value = name;
    setName('');
    setError(null);
    try {
      await productosRepo.addStore(value);
    } catch (err) {
      setName(value);
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <>
      <Sheet open={open && deleting === null} title="Supermercados" onClose={onClose}>
        <div className="max-h-[70vh] space-y-3 overflow-y-auto pb-2">
          {stores.length === 0 && <p className="text-sm text-muted">Añade los supermercados donde sueles comprar.</p>}
          <ul className="divide-y divide-border/60">
            {stores.map((s, i) => (
              <li key={s.id} className="flex items-center gap-1 py-1">
                <input
                  defaultValue={s.name}
                  aria-label={`Nombre de ${s.name}`}
                  maxLength={40}
                  onBlur={(e) => e.target.value.trim() !== s.name && void productosRepo.renameStore(s.id, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  className="h-11 min-w-0 flex-1 rounded-lg bg-transparent px-2 outline-none focus:bg-bg"
                />
                <IconButton label={`Subir ${s.name}`} disabled={i === 0} onClick={() => void productosRepo.moveStore(s.id, -1)} className="size-10">
                  <ChevronUp className="size-5" />
                </IconButton>
                <IconButton
                  label={`Bajar ${s.name}`}
                  disabled={i === stores.length - 1}
                  onClick={() => void productosRepo.moveStore(s.id, 1)}
                  className="size-10"
                >
                  <ChevronDown className="size-5" />
                </IconButton>
                <IconButton label={`Borrar ${s.name}`} onClick={() => setDeleting(s)} className="size-10 text-danger">
                  <Trash2 className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) void add();
            }}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nuevo supermercado (p. ej. Mercadona)"
              aria-label="Nuevo supermercado"
              maxLength={40}
              autoFocus={stores.length === 0}
              className="h-12 min-w-0 flex-1 rounded-xl border border-border bg-bg px-3 outline-none placeholder:text-muted/60 focus:border-accent"
            />
            <button
              type="submit"
              aria-label="Añadir supermercado"
              disabled={!name.trim()}
              className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-ink disabled:opacity-40"
            >
              <Plus className="size-5" />
            </button>
          </form>
          {error && <p className="rounded-xl bg-danger/15 px-3 py-2 text-sm text-danger">{error}</p>}
        </div>
      </Sheet>
      <ConfirmSheet
        open={deleting !== null}
        title={`¿Borrar ${deleting?.name ?? ''}?`}
        message="Sus precios dejarán de contar y los productos que lo tenían como preferido volverán al más barato."
        confirmLabel="Borrar"
        danger
        onConfirm={() => deleting && void productosRepo.archiveStore(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
