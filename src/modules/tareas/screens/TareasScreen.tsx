import { useEffect, useState } from 'react';
import { Check, ListChecks, Plus, SlidersHorizontal } from 'lucide-react';
import { Screen } from '@/core/components/Screen';
import { IconButton } from '@/core/components/Button';
import { EmptyState } from '@/core/components/EmptyState';
import { ConfirmSheet } from '@/core/components/Sheet';
import { FilterChips } from '@/core/components/Chips';
import { PersonDot } from '@/core/components/Person';
import { formatDateShort } from '@/core/lib/format';
import { PERSON_LABEL, useDevicePerson, type Person } from '@/core/lib/person';
import { tareasRepo, useTareas } from '../data/hooks';
import type { Task } from '../data/types';
import { isOverdue, sortPending } from '../lib/order';
import { TaskSheet } from '../components/TaskSheet';

function TaskRow({ task, onDone, onEdit }: { task: Task; onDone: () => void; onEdit: () => void }) {
  const overdue = isOverdue(task);
  return (
    <li className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`Hecha (se borra): ${task.title}`}
        onClick={onDone}
        className="group grid size-11 shrink-0 place-items-center"
      >
        <span className="grid size-6 place-items-center rounded-full border-2 border-muted/60 text-transparent group-active:border-accent group-active:bg-accent group-active:text-accent-ink">
          <Check className="size-4" strokeWidth={3} />
        </span>
      </button>
      <button type="button" onClick={onEdit} className="flex min-h-11 min-w-0 flex-1 flex-col justify-center py-2 pr-2 text-left">
        <span className="leading-snug">{task.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          {task.assignee === 'both' ? <span>Los dos</span> : <PersonDot person={task.assignee} />}
          {task.urgent && <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-medium text-amber-300">Urgente</span>}
          {task.dueDate && (
            <span className={overdue ? 'font-medium text-danger' : ''}>
              {overdue ? 'Venció el' : 'Antes del'} {formatDateShort(task.dueDate)}
            </span>
          )}
          {task.note && <span className="truncate">· {task.note}</span>}
        </span>
      </button>
    </li>
  );
}

type Who = 'all' | Person;

/**
 * Tareas de la casa: cualquiera de los dos apunta lo que hay que hacer. Al marcarla como hecha
 * se borra (con unos segundos para deshacer, por si fue sin querer).
 */
export function TareasScreen() {
  const tasks = useTareas();
  const person = useDevicePerson();
  const [who, setWho] = useState<Who>('all');
  const [text, setText] = useState('');
  const [adding, setAdding] = useState<string | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [justDone, setJustDone] = useState<Task | null>(null);

  // El aviso de "Deshacer" desaparece solo.
  useEffect(() => {
    if (!justDone) return;
    const timer = setTimeout(() => setJustDone(null), 5000);
    return () => clearTimeout(timer);
  }, [justDone]);

  const all = tasks ?? [];
  const shown = sortPending(all.filter((t) => who === 'all' || t.assignee === who || t.assignee === 'both'));

  const quickAdd = () => {
    const title = text.trim();
    if (!title) return;
    setText('');
    // Si estás filtrando por alguien, la tarea es para esa persona.
    void tareasRepo.addTask({ title, note: '', assignee: who === 'all' ? 'both' : who, urgent: false, dueDate: null }, person);
  };

  const complete = (t: Task) => {
    setJustDone(t);
    void tareasRepo.deleteTask(t.id);
  };

  return (
    <Screen
      title="Tareas"
      subtitle={tasks ? `${all.length} pendiente${all.length === 1 ? '' : 's'}` : undefined}
      backTo="/"
      footer={
        <div className="space-y-1.5">
          {justDone && (
            <div role="status" className="flex items-center gap-2 rounded-2xl bg-surface-2 py-1 pr-1 pl-4 text-sm">
              <span className="min-w-0 flex-1 truncate">
                Hecha: <span className="text-muted">{justDone.title}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  void tareasRepo.restoreTask(justDone);
                  setJustDone(null);
                }}
                className="h-11 shrink-0 rounded-xl px-3 font-semibold text-accent active:bg-border"
              >
                Deshacer
              </button>
            </div>
          )}
          <form
            className="flex items-center gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              quickAdd();
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Nueva tarea…"
              aria-label="Nueva tarea"
              enterKeyHint="done"
              maxLength={200}
              className="h-14 min-w-0 flex-1 rounded-2xl bg-bg px-4 outline-none placeholder:text-muted/60"
            />
            <IconButton label="Añadir con detalles" onClick={() => setAdding(text)}>
              <SlidersHorizontal className="size-5" />
            </IconButton>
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
      <FilterChips
        label="Para quién"
        value={who}
        onChange={setWho}
        options={[
          { id: 'all' as const, label: 'Todas' },
          { id: 'me' as const, label: `Para ${PERSON_LABEL.me}` },
          { id: 'partner' as const, label: `Para ${PERSON_LABEL.partner}` },
        ]}
      />

      {tasks && shown.length === 0 && (
        <EmptyState icon={ListChecks} title="Nada pendiente">
          Escribe abajo lo que haya que hacer en casa. Lo verá también tu pareja.
        </EmptyState>
      )}

      {shown.length > 0 && (
        <ul className="mt-2 divide-y divide-border/60">
          {shown.map((t) => (
            <TaskRow key={t.id} task={t} onDone={() => complete(t)} onEdit={() => setEditing(t)} />
          ))}
        </ul>
      )}

      <TaskSheet
        open={adding !== null}
        initialTitle={adding ?? ''}
        onSubmit={async (input) => {
          await tareasRepo.addTask(input, person);
          setText('');
        }}
        onClose={() => setAdding(null)}
      />
      <TaskSheet
        open={editing !== null}
        task={editing}
        onSubmit={(input) => tareasRepo.updateTask(editing!.id, input)}
        onDelete={() => {
          setDeleting(editing);
          setEditing(null);
        }}
        onClose={() => setEditing(null)}
      />
      <ConfirmSheet
        open={deleting !== null}
        title="¿Borrar la tarea?"
        message={deleting?.title}
        confirmLabel="Borrar"
        danger
        onConfirm={() => deleting && void tareasRepo.deleteTask(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </Screen>
  );
}
