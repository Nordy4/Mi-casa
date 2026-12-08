import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Sheet } from '@/core/components/Sheet';
import { Field } from '@/core/components/Field';
import { Button } from '@/core/components/Button';
import { MoneyField } from '@/core/components/MoneyField';
import { ChipPicker } from '@/core/components/Chips';
import { centsToInput, parseMoneyToCents, todayKey } from '@/core/lib/format';
import { SUPPLIES, type Bill, type BillInput, type SupplyId } from '../data/types';

interface Props {
  open: boolean;
  /** Si se pasa, edita esa factura. */
  bill?: Bill | null;
  /** Todas las facturas: al elegir suministro se propone la última compañía usada. */
  history: Bill[];
  onSubmit: (input: BillInput) => void | Promise<void>;
  onDelete?: () => void;
  onClose: () => void;
}

/** Añadir o editar una factura. */
export function BillSheet({ open, bill, history, onSubmit, onDelete, onClose }: Props) {
  const [supply, setSupply] = useState<SupplyId>('luz');
  const [company, setCompany] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayKey());
  const [paid, setPaid] = useState(true);
  const [note, setNote] = useState('');

  const lastCompany = (s: SupplyId) => history.find((b) => b.supply === s && b.company)?.company ?? '';

  useEffect(() => {
    if (!open) return;
    const s = bill?.supply ?? 'luz';
    setSupply(s);
    setCompany(bill ? bill.company : lastCompany(s));
    setAmount(centsToInput(bill?.amountCents));
    setDate(bill?.date ?? todayKey());
    setPaid(bill?.paid ?? true);
    setNote(bill?.note ?? '');
  }, [open, bill]);

  const cents = parseMoneyToCents(amount);
  const valid = cents !== null && /^\d{4}-\d{2}-\d{2}$/.test(date);

  return (
    <Sheet open={open} title={bill ? 'Editar factura' : 'Nueva factura'} onClose={onClose}>
      <form
        className="max-h-[75vh] space-y-4 overflow-y-auto pb-1"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid) return;
          await onSubmit({ supply, company, amountCents: cents!, date, paid, note });
          onClose();
        }}
      >
        <ChipPicker
          label="Suministro"
          options={[...SUPPLIES]}
          value={supply}
          onChange={(s) => {
            // Cambia la compañía propuesta solo si no la has escrito tú.
            if (!bill && (company === '' || company === lastCompany(supply))) setCompany(lastCompany(s));
            setSupply(s);
          }}
        />
        <MoneyField label="Importe" value={amount} onChange={setAmount} autoFocus={!bill} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Fecha" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Field label="Compañía" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Opcional" maxLength={60} />
        </div>
        <label className="flex h-12 items-center justify-between rounded-xl border border-border bg-bg px-3">
          <span className="text-sm">Pagada</span>
          <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} className="size-5 accent-[#5fd4a0]" />
        </label>
        <Field label="Nota (opcional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Periodo, kWh…" maxLength={200} />

        <div className="flex gap-3 pt-1">
          {bill && onDelete && (
            <Button variant="danger" size="lg" onClick={onDelete} aria-label="Borrar factura">
              <Trash2 className="size-5" />
            </Button>
          )}
          <Button type="submit" size="lg" block disabled={!valid}>
            {bill ? 'Guardar' : 'Añadir factura'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
