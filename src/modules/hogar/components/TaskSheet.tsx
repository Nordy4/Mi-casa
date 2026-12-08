import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Sheet } from '@/core/components/Sheet';
import { Field } from '@/core/components/Field';
import { Button } from '@/core/components/Button';
import type { MaintenanceTask, TaskInput } from '../data/types';
import { formatEvery } from '../lib/dates';

const PRESETS = [1, 3, 6, 12, 24];

interface Props {
  open: boolean;
  task?: MaintenanceTask | null;
  onSubmit: (input: TaskInput) => void | Promise<void>;
  onDelete?: () => void;
  onClose: () => void;
}

/** Crear o editar una tarea de mantenimiento: nombre y cada cuánto. */
export function TaskSheet({ open, task, onSubmit, onDelete, onClose }: Props) {
  const [name, setName] = useState('');
  const [every, setEvery] = useState('6');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(task?.name ?? '');
    setEvery(String(task?.everyMonths ?? 6));
    setNote(task?.note ?? '');
  }, [open, task]);

  const months = Number(every);
  const valid = name.trim() !== '' && Number.isInteger(months) && months >= 1 && months <= 120;

  return (
    <Sheet open={open} title={task ? 'Editar tarea' : 'Nueva tarea'} onClose={onClose}>
      <form
        className="max-h-[75vh] space-y-4 overflow-y-auto pb-1"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid) return;
          await onSubmit({ name, everyMonths: months, note });
          onClose();
        }}
      >
        <Field
          label="Tarea"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="p. ej. Purgar radiadores"
          maxLength={80}
          autoFocus={!task}
        />
        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">Se repite</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={months === m}
                onClick={() => setEvery(String(m))}
                className={`h-9 rounded-full border px-3 text-sm font-medium ${
                  months === m ? 'border-accent bg-accent/15 text-accent' : 'border-border text-muted'
                }`}
              >
                {formatEvery(m)}
              </button>
            ))}
            <label className="flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm text-muted focus-within:border-accent">
              cada
              <input
                inputMode="numeric"
                value={every}
                onChange={(e) => setEvery(e.target.value.replace(/\D/g, '').slice(0, 3))}
                aria-label="Meses entre cada vez"
                className="w-8 bg-transparent text-center text-text outline-none"
              />
              meses
            </label>
          </div>
        </div>
        <Field label="Nota (opcional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Teléfono del técnico…" maxLength={200} />

        <div className="flex gap-3 pt-1">
          {task && onDelete && (
            <Button variant="danger" size="lg" onClick={onDelete} aria-label="Borrar tarea">
              <Trash2 className="size-5" />
            </Button>
          )}
          <Button type="submit" size="lg" block disabled={!valid}>
            {task ? 'Guardar' : 'Añadir tarea'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
