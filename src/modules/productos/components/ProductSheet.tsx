import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Sheet } from '@/core/components/Sheet';
import { Field } from '@/core/components/Field';
import { Button } from '@/core/components/Button';
import { ChipPicker } from '@/core/components/Chips';
import { CATEGORIES, type CategoryId } from '@/core/lib/categories';
import type { Product, ProductInput } from '../data/types';

interface Props {
  open: boolean;
  product?: Product | null;
  onSubmit: (input: ProductInput) => void | Promise<void>;
  onDelete?: () => void;
  onClose: () => void;
}

/** Crear o editar un producto: nombre, formato y categoría. Los precios van en su ficha. */
export function ProductSheet({ open, product, onSubmit, onDelete, onClose }: Props) {
  const [name, setName] = useState('');
  const [format, setFormat] = useState('');
  const [category, setCategory] = useState<CategoryId>('despensa');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(product?.name ?? '');
    setFormat(product?.format ?? '');
    setCategory(product?.category ?? 'despensa');
    setNote(product?.note ?? '');
  }, [open, product]);

  return (
    <Sheet open={open} title={product ? 'Editar producto' : 'Nuevo producto'} onClose={onClose}>
      <form
        className="max-h-[75vh] space-y-4 overflow-y-auto pb-1"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) return;
          await onSubmit({ name, format, category, note });
          onClose();
        }}
      >
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <Field
            label="Producto"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="p. ej. Leche semidesnatada"
            maxLength={80}
            autoFocus={!product}
          />
          <Field label="Formato" value={format} onChange={(e) => setFormat(e.target.value)} placeholder="1 L" maxLength={30} />
        </div>
        <ChipPicker label="Categoría" options={[...CATEGORIES]} value={category} onChange={setCategory} />
        <Field label="Nota (opcional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Marca, variedad…" maxLength={200} />
        <div className="flex gap-3 pt-1">
          {product && onDelete && (
            <Button variant="danger" size="lg" onClick={onDelete} aria-label="Borrar producto">
              <Trash2 className="size-5" />
            </Button>
          )}
          <Button type="submit" size="lg" block disabled={!name.trim()}>
            {product ? 'Guardar' : 'Añadir producto'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
