import { todayKey } from '@/core/lib/format';
import type { MaintenanceTask, TaskLog, TaskWithStatus } from '../data/types';

/** Suma meses a YYYY-MM-DD. Si el día no existe (31 → febrero), usa el último del mes. */
export function addMonths(key: string, months: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const target = new Date(y, m - 1 + months, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d, last));
  return todayKey(target);
}

export function withStatus(task: MaintenanceTask, logs: TaskLog[]): TaskWithStatus {
  const lastDoneAt = logs.filter((l) => l.taskId === task.id).reduce<string | null>((max, l) => (!max || l.date > max ? l.date : max), null);
  return { ...task, lastDoneAt, nextDue: lastDoneAt ? addMonths(lastDoneAt, task.everyMonths) : null };
}

export type DueState = 'overdue' | 'soon' | 'ok' | 'unknown';

/** Vencida, este mes (próximos 30 días), al día o sin registrar. */
export function dueState(nextDue: string | null, today = todayKey()): DueState {
  if (!nextDue) return 'unknown';
  if (nextDue < today) return 'overdue';
  if (nextDue <= addMonths(today, 1)) return 'soon';
  return 'ok';
}

/** "cada mes", "cada 3 meses", "cada año", "cada 2 años". */
export function formatEvery(months: number): string {
  if (months === 1) return 'cada mes';
  if (months % 12 === 0) return months === 12 ? 'cada año' : `cada ${months / 12} años`;
  return `cada ${months} meses`;
}

/** "YYYY-MM" → "noviembre 2026" */
export function formatMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
}
