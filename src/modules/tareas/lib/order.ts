import { todayKey } from '@/core/lib/format';
import type { Task } from '../data/types';

export const isOverdue = (t: Task, today = todayKey()) => !!t.dueDate && t.dueDate < today;

/** Pendientes: vencidas y urgentes primero, luego por fecha límite, y las más nuevas arriba. */
export function sortPending(list: Task[]): Task[] {
  const today = todayKey();
  const rank = (t: Task) => (isOverdue(t, today) ? 0 : t.urgent ? 1 : 2);
  return [...list].sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') ||
      b.createdAt.localeCompare(a.createdAt),
  );
}
