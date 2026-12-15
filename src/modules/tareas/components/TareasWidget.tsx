import { ListChecks } from 'lucide-react';
import { WidgetCard, WidgetEmpty, WidgetStat } from '@/core/components/WidgetCard';
import { PersonDot } from '@/core/components/Person';
import { useTareas } from '../data/hooks';
import { isOverdue, sortPending } from '../lib/order';

/** Tarjeta del Panel: cuántas tareas quedan y las primeras de la lista. */
export function TareasWidget() {
  const tasks = useTareas();
  const pending = sortPending(tasks ?? []);

  return (
    <WidgetCard icon={ListChecks} title="Tareas" to="/tareas">
      <WidgetStat label="Pendientes" value={pending.length} />
      {tasks && pending.length === 0 ? (
        <WidgetEmpty>Apunta lo que haya que hacer en casa.</WidgetEmpty>
      ) : (
        <ul>
          {pending.slice(0, 3).map((t, i) => (
            <li
              key={t.id}
              className={`flex min-w-0 items-center gap-2 border-t border-[#222a27] py-[7px] text-[13px] lg:py-2.5 lg:text-sm ${i === 2 ? 'hidden lg:flex' : ''}`}
            >
              <span className={`min-w-0 flex-1 truncate ${isOverdue(t) ? 'text-danger' : ''}`}>{t.title}</span>
              {t.assignee !== 'both' && <PersonDot person={t.assignee} showName={false} className="shrink-0" />}
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}

/** En la barra lateral: tareas vencidas (ámbar) o, si no hay, cuántas quedan. */
export function useTareasBadge() {
  const tasks = useTareas();
  const pending = tasks ?? [];
  const overdue = pending.filter((t) => isOverdue(t)).length;
  if (overdue) return { text: `${overdue} vencida${overdue === 1 ? '' : 's'}`, tone: 'warning' as const };
  return pending.length ? { text: String(pending.length) } : null;
}
