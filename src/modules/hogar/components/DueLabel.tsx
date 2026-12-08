import { formatDateShort, todayKey } from '@/core/lib/format';
import { dueState } from '../lib/dates';

/** "Vencida desde 3 nov" (rojo) · "Toca el 20 dic" (ámbar) · "Próxima: 4 may" · "Sin registrar". */
export function DueLabel({ nextDue }: { nextDue: string | null }) {
  const state = dueState(nextDue);
  if (state === 'unknown') return <span className="text-muted">Sin registrar</span>;
  if (state === 'overdue') return <span className="text-danger">Vencida desde el {formatDateShort(nextDue!)}</span>;
  if (state === 'soon') {
    return <span className="text-amber-300">{nextDue === todayKey() ? 'Toca hoy' : `Toca el ${formatDateShort(nextDue!)}`}</span>;
  }
  return <span className="text-muted">Próxima: {formatDateShort(nextDue!)}</span>;
}
