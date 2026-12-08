import { Wrench } from 'lucide-react';
import { WidgetCard, WidgetEmpty, WidgetStat } from '@/core/components/WidgetCard';
import { formatMoney, todayKey } from '@/core/lib/format';
import { useBills, useTasks } from '../data/hooks';
import { addMonths, dueState } from '../lib/dates';
import { hogarPaths } from '../paths';
import { DueLabel } from './DueLabel';

/** Tarjeta del Panel: gasto medio al mes en facturas y las próximas tareas de mantenimiento. */
export function HogarWidget() {
  const bills = useBills();
  const tasks = useTasks();
  const today = todayKey();
  const yearAgo = addMonths(today, -12);
  const perMonth = Math.round((bills ?? []).filter((b) => b.date > yearAgo && b.date <= today).reduce((s, b) => s + b.amountCents, 0) / 12);
  const upcoming = (tasks ?? []).filter((t) => dueState(t.nextDue) !== 'unknown').slice(0, 3);

  return (
    <WidgetCard icon={Wrench} title="Hogar" to={hogarPaths.maintenance}>
      <WidgetStat label="Facturas al mes" value={formatMoney(perMonth)} below={<span className="hidden lg:inline">media de 12 meses</span>} />
      {tasks && upcoming.length === 0 ? (
        <WidgetEmpty>Apunta cuándo hiciste cada tarea para ver lo que toca.</WidgetEmpty>
      ) : (
        <ul>
          {upcoming.map((t, i) => (
            <li key={t.id} className={`border-t border-[#222a27] py-[7px] lg:py-2.5 ${i === 2 ? 'hidden lg:block' : ''}`}>
              <span className="block truncate text-[13px] lg:text-sm">{t.name}</span>
              <span className="block truncate text-xs lg:text-[13px]">
                <DueLabel nextDue={t.nextDue} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}

/** En la barra lateral: tareas vencidas (ámbar). */
export function useHogarBadge() {
  const tasks = useTasks();
  const overdue = (tasks ?? []).filter((t) => dueState(t.nextDue) === 'overdue').length;
  return overdue ? { text: `${overdue} vencida${overdue === 1 ? '' : 's'}`, tone: 'warning' as const } : null;
}
