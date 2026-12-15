import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { Sheet } from '@/core/components/Sheet';
import { Field } from '@/core/components/Field';
import { Button, IconButton } from '@/core/components/Button';
import { PersonDot, PersonPicker } from '@/core/components/Person';
import { todayKey } from '@/core/lib/format';
import type { Assignee, Task, TaskInput } from '../data/types';

interface Props {
  open: boolean;
  /** Si se pasa, edita esa tarea; si no, crea una nueva. */
  task?: Task | null;
  /** Título inicial al crear (lo escrito en la barra de abajo). */
  initialTitle?: string;
  onSubmit: (input: TaskInput) => void | Promise<void>;
  onDelete?: () => void;
  onClose: () => void;
}

/** Añadir o editar una tarea: qué, para quién, si es urgente, fecha límite y nota. */
export function TaskSheet({ open, task, initialTitle, onSubmit, onDelete, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState<Assignee>('both');
  const [urgent, setUrgent] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(task?.title ?? initialTitle ?? '');
    setAssignee(task?.assignee ?? 'both');
    setUrgent(task?.urgent ?? false);
    setDueDate(task?.dueDate ?? '');
    setNote(task?.note ?? '');
    setError(null);
  }, [open, task, initialTitle]);

  return (
    <Sheet open={open} title={task ? 'Editar tarea' : 'Nueva tarea'} onClose={onClose}>
      <form
        className="max-h-[75vh] space-y-4 overflow-y-auto pb-1"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!title.trim()) return;
          try {
            await onSubmit({ title, assignee, urgent, dueDate: dueDate || null, note });
            onClose();
          } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
          }
        }}
      >
        <Field
          label="Qué hay que hacer"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="p. ej. Cambiar la bombilla del pasillo"
          maxLength={200}
          autoFocus={!task}
        />
        <PersonPicker label="Para" value={assignee} onChange={setAssignee} allowBoth />

        <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-bg px-4 py-2">
          <span className="font-medium">Urgente</span>
          <input
            type="checkbox"
            checked={urgent}
            onChange={(e) => setUrgent(e.target.checked)}
            className="size-5 accent-[var(--color-accent)]"
          />
        </label>

        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Field label="Fecha límite (opcional)" type="date" min={task ? undefined : todayKey()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          {dueDate && (
            <IconButton label="Quitar fecha límite" onClick={() => setDueDate('')}>
              <X className="size-5" />
            </IconButton>
          )}
        </div>

        <Field label="Nota (opcional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Detalles, material…" maxLength={500} />

        {task && (
          <p className="text-xs text-muted">
            La apuntó <PersonDot person={task.addedBy} className="text-text" />
          </p>
        )}

        {error && <p className="rounded-xl bg-danger/15 px-3 py-2 text-sm text-danger">{error}</p>}

        <div className="flex gap-3 pt-1">
          {task && onDelete && (
            <Button variant="danger" size="lg" onClick={onDelete} aria-label="Borrar tarea">
              <Trash2 className="size-5" />
            </Button>
          )}
          <Button type="submit" size="lg" block disabled={!title.trim()}>
            {task ? 'Guardar' : 'Añadir'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
