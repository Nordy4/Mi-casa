import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Check, Pencil, Trash2 } from 'lucide-react';
import { Screen } from '@/core/components/Screen';
import { Button, IconButton } from '@/core/components/Button';
import { ConfirmSheet } from '@/core/components/Sheet';
import { PersonDot } from '@/core/components/Person';
import { formatDateLong, formatMoney } from '@/core/lib/format';
import { hogarRepo, useTask } from '../data/hooks';
import type { TaskLog } from '../data/types';
import { formatEvery } from '../lib/dates';
import { hogarPaths } from '../paths';
import { DoneSheet } from '../components/DoneSheet';
import { DueLabel } from '../components/DueLabel';
import { TaskSheet } from '../components/TaskSheet';

/** Detalle de una tarea: cuándo toca, historial de veces que se hizo, editar y borrar. */
export function TaskScreen() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const data = useTask(id);
  const [editing, setEditing] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [doing, setDoing] = useState(false);
  const [deletingLog, setDeletingLog] = useState<TaskLog | null>(null);

  if (data === undefined) return <Screen title="" backTo={hogarPaths.maintenance}>{null}</Screen>;
  if (data === null || data.task.archivedAt) {
    return (
      <Screen title="Tarea no encontrada" backTo={hogarPaths.maintenance}>
        <p className="text-muted">Esta tarea ya no existe.</p>
      </Screen>
    );
  }
  const { task, logs } = data;
  const totalCost = logs.reduce((s, l) => s + (l.costCents ?? 0), 0);

  return (
    <Screen
      title={task.name}
      subtitle={formatEvery(task.everyMonths)}
      backTo={hogarPaths.maintenance}
      actions={
        <IconButton label="Editar tarea" onClick={() => setEditing(true)}>
          <Pencil className="size-5" />
        </IconButton>
      }
      footer={
        <Button size="lg" block onClick={() => setDoing(true)}>
          <Check className="size-5" /> Apuntar que se ha hecho
        </Button>
      }
    >
      <section className="card rounded-2xl p-4">
        <p className="text-lg font-semibold">
          <DueLabel nextDue={task.nextDue} />
        </p>
        <p className="mt-1 text-sm text-muted">
          {task.lastDoneAt ? `Última vez: ${formatDateLong(task.lastDoneAt)}` : 'Apunta la última vez que se hizo para saber cuándo toca.'}
        </p>
        {task.note && <p className="mt-3 text-sm whitespace-pre-wrap">{task.note}</p>}
      </section>

      <h2 className="mt-6 mb-1 flex justify-between text-xs font-semibold tracking-[0.08em] text-muted uppercase">
        <span>Historial</span>
        {totalCost > 0 && <span className="num">{formatMoney(totalCost)} en total</span>}
      </h2>
      {logs.length === 0 ? (
        <p className="py-3 text-sm text-muted">Aún no se ha apuntado ninguna vez.</p>
      ) : (
        <ul className="divide-y divide-border/60">
          {logs.map((l) => (
            <li key={l.id} className="flex items-center gap-2 py-2">
              <span className="min-w-0 flex-1">
                <span className="block">{formatDateLong(l.date)}</span>
                <span className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
                  <PersonDot person={l.doneBy} />
                  {l.costCents !== null && <span className="num">{formatMoney(l.costCents)}</span>}
                  {l.note && <span className="truncate">{l.note}</span>}
                </span>
              </span>
              <IconButton label={`Borrar registro del ${formatDateLong(l.date)}`} onClick={() => setDeletingLog(l)} className="size-10">
                <Trash2 className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}

      <TaskSheet
        open={editing}
        task={task}
        onSubmit={(input) => hogarRepo.updateTask(task.id, input)}
        onDelete={() => {
          setEditing(false);
          setArchiving(true);
        }}
        onClose={() => setEditing(false)}
      />
      <DoneSheet task={doing ? task : null} onSubmit={(input) => hogarRepo.addLog(task.id, input)} onClose={() => setDoing(false)} />
      <ConfirmSheet
        open={archiving}
        title="¿Borrar esta tarea?"
        message={task.name}
        confirmLabel="Borrar"
        danger
        onConfirm={() => {
          void hogarRepo.archiveTask(task.id);
          navigate(hogarPaths.maintenance, { replace: true });
        }}
        onClose={() => setArchiving(false)}
      />
      <ConfirmSheet
        open={deletingLog !== null}
        title="¿Borrar este registro?"
        message={deletingLog && formatDateLong(deletingLog.date)}
        confirmLabel="Borrar"
        danger
        onConfirm={() => deletingLog && void hogarRepo.deleteLog(deletingLog.id)}
        onClose={() => setDeletingLog(null)}
      />
    </Screen>
  );
}
