import { useEffect, useState } from 'react';
import { Sheet } from '@/core/components/Sheet';
import { Field } from '@/core/components/Field';
import { Button } from '@/core/components/Button';
import { MoneyField } from '@/core/components/MoneyField';
import { PersonPicker } from '@/core/components/Person';
import { parseMoneyToCents, todayKey } from '@/core/lib/format';
import { useDevicePerson, type Person } from '@/core/lib/person';
import type { MaintenanceTask, TaskLogInput } from '../data/types';

interface Props {
  task: MaintenanceTask | null;
  onSubmit: (input: TaskLogInput) => void | Promise<void>;
  onClose: () => void;
}

/** Apuntar que se ha hecho una tarea: cuándo, quién y (opcional) cuánto costó. */
export function DoneSheet({ task, onSubmit, onClose }: Props) {
  const me = useDevicePerson();
  const [date, setDate] = useState(todayKey());
  const [doneBy, setDoneBy] = useState<Person>(me);
  const [cost, setCost] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!task) return;
    setDate(todayKey());
    setDoneBy(me);
    setCost('');
    setNote('');
  }, [task, me]);

  const costCents = cost.trim() ? parseMoneyToCents(cost) : null;
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= todayKey() && (cost.trim() === '' || costCents !== null);

  return (
    <Sheet open={task !== null} title={task ? `Hecho: ${task.name}` : ''} onClose={onClose}>
      <form
        className="max-h-[75vh] space-y-4 overflow-y-auto pb-1"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid) return;
          await onSubmit({ date, doneBy, costCents, note });
          onClose();
        }}
      >
        <Field label="Fecha" type="date" value={date} max={todayKey()} onChange={(e) => setDate(e.target.value)} />
        <PersonPicker label="Lo hizo" value={doneBy} onChange={setDoneBy} />
        <MoneyField label="Coste (opcional)" value={cost} onChange={setCost} />
        <Field label="Nota (opcional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
        <Button type="submit" size="lg" block disabled={!valid}>
          Apuntar
        </Button>
      </form>
    </Sheet>
  );
}
