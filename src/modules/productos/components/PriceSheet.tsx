import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Sheet } from '@/core/components/Sheet';
import { Button } from '@/core/components/Button';
import { MoneyField } from '@/core/components/MoneyField';
import { centsToInput, parseMoneyToCents } from '@/core/lib/format';

interface Props {
  /** null = cerrado. */
  target: { productName: string; storeName: string; priceCents: number | null } | null;
  onSubmit: (priceCents: number | null) => void | Promise<void>;
  onClose: () => void;
}

/** Apuntar el precio de un producto en un supermercado (o quitarlo). */
export function PriceSheet({ target, onSubmit, onClose }: Props) {
  const [value, setValue] = useState('');

  useEffect(() => {
    if (target) setValue(centsToInput(target.priceCents));
  }, [target]);

  const cents = parseMoneyToCents(value);

  return (
    <Sheet open={target !== null} title={target ? `${target.productName} · ${target.storeName}` : ''} onClose={onClose}>
      <form
        className="space-y-4 pb-1"
        onSubmit={async (e) => {
          e.preventDefault();
          if (cents === null) return;
          await onSubmit(cents);
          onClose();
        }}
      >
        <MoneyField label="Precio" value={value} onChange={setValue} autoFocus />
        <div className="flex gap-3">
          {target?.priceCents !== null && (
            <Button
              variant="danger"
              size="lg"
              aria-label="Quitar precio"
              onClick={async () => {
                await onSubmit(null);
                onClose();
              }}
            >
              <Trash2 className="size-5" />
            </Button>
          )}
          <Button type="submit" size="lg" block disabled={cents === null}>
            Guardar precio
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
