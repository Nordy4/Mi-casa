import { useState } from 'react';
import { Link } from 'react-router';
import { Check, Plus, Wrench } from 'lucide-react';
import { Screen } from '@/core/components/Screen';
import { Button, IconButton } from '@/core/components/Button';
import { EmptyState } from '@/core/components/EmptyState';
import { hogarRepo, useTasks } from '../data/hooks';
import type { TaskWithStatus } from '../data/types';
import { formatEvery } from '../lib/dates';
import { hogarPaths } from '../paths';
import { DoneSheet } from '../components/DoneSheet';
import { DueLabel } from '../components/DueLabel';
import { HogarTabs } from '../components/HogarTabs';
import { TaskSheet } from '../components/TaskSheet';

/** Tareas periódicas de la casa por urgencia. "✓" apunta que se ha hecho hoy (o en otra fecha). */
export function MaintenanceScreen() {
  const tasks = useTasks();
  const [adding, setAdding] = useState(false);
  const [done, setDone] = useState<TaskWithStatus | null>(null);

  return (
    <Screen
      title="Mantenimiento"
      subtitle="Hogar"
      backTo="/"
      footer={
        <div className="space-y-1.5">
          <Button size="lg" block onClick={() => setAdding(true)}>
            <Plus className="size-5" /> Nueva tarea
          </Button>
          <HogarTabs />
        </div>
      }
    >
      {tasks && tasks.length === 0 && (
        <EmptyState icon={Wrench} title="Sin tareas">
          Añade lo que hay que revisar o limpiar cada cierto tiempo y te avisará cuando toque.
        </EmptyState>
      )}

      {tasks && tasks.length > 0 && (
        <ul className="divide-y divide-border/60">
          {tasks.map((t) => (
            <li key={t.id} className="flex items-center gap-2">
              <Link to={hogarPaths.task(t.id)} className="flex min-h-16 min-w-0 flex-1 flex-col justify-center py-2 active:opacity-70">
                <span className="truncate font-medium">{t.name}</span>
                <span className="truncate text-sm">
                  <DueLabel nextDue={t.nextDue} />
                  <span className="text-muted"> · {formatEvery(t.everyMonths)}</span>
                </span>
              </Link>
              <IconButton label={`Hecho: ${t.name}`} onClick={() => setDone(t)} className="bg-surface text-accent">
                <Check className="size-5" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}

      <TaskSheet open={adding} onSubmit={(input) => hogarRepo.addTask(input)} onClose={() => setAdding(false)} />
      <DoneSheet task={done} onSubmit={(input) => hogarRepo.addLog(done!.id, input)} onClose={() => setDone(null)} />
    </Screen>
  );
}
