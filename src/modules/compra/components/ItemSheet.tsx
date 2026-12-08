import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Sheet } from '@/core/components/Sheet';
import { Field } from '@/core/components/Field';
import { Button } from '@/core/components/Button';
import { ChipPicker } from '@/core/components/Chips';
import { PersonDot } from '@/core/components/Person';
import { CATEGORIES, type CategoryId, type ShoppingItem, type ShoppingItemInput } from '../data/types';

interface Props {
  item: ShoppingItem | null;
  onSubmit: (input: ShoppingItemInput) => void | Promise<void>;
  onDelete: () => void;
  onClose: () => void;
}

/** Editar un producto de la lista: nombre, cantidad y pasillo. */
export function ItemSheet({ item, onSubmit, onDelete, onClose }: Props) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState<CategoryId>('otros');

  useEffect(() => {
    if (!item) return;
    setName(item.name);
    setQuantity(item.quantity);
    setCategory(item.category);
  }, [item]);

  return (
    <Sheet open={item !== null} title="Editar producto" onClose={onClose}>
      <form
        className="max-h-[75vh] space-y-4 overflow-y-auto pb-1"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) return;
          await onSubmit({ name, quantity, category });
          onClose();
        }}
      >
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <Field label="Producto" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
          <Field label="Cantidad" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="1 kg" maxLength={30} />
        </div>
        <ChipPicker label="Pasillo" options={[...CATEGORIES]} value={category} onChange={setCategory} />
        {item && (
          <p className="text-xs text-muted">
            Lo añadió <PersonDot person={item.addedBy} className="text-text" />
          </p>
        )}
        <div className="flex gap-3 pt-1">
          <Button variant="danger" size="lg" onClick={onDelete} aria-label="Quitar de la lista">
            <Trash2 className="size-5" />
          </Button>
          <Button type="submit" size="lg" block disabled={!name.trim()}>
            Guardar
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
