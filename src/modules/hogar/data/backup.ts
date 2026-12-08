import { isPerson } from '@/core/lib/person';
import { hogarRepo } from './hooks';
import { isSupply, type Bill, type HogarExport, type MaintenanceTask, type TaskLog } from './types';

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Comprobación del formato antes de sustituir los datos. */
export function parseHogarExport(data: unknown): HogarExport {
  const d = data as { bills?: unknown; tasks?: unknown; logs?: unknown } | null;
  if (!Array.isArray(d?.bills) || !Array.isArray(d.tasks) || !Array.isArray(d.logs)) {
    throw new Error('Copia de Hogar no válida: faltan "bills", "tasks" o "logs"');
  }
  for (const b of d.bills) {
    const ok = isObj(b) && typeof b.id === 'string' && typeof b.amountCents === 'number' && DATE.test(String(b.date));
    if (!ok) throw new Error('Copia de Hogar no válida: factura incompleta');
  }
  for (const t of d.tasks) {
    const ok = isObj(t) && typeof t.id === 'string' && typeof t.name === 'string' && typeof t.everyMonths === 'number';
    if (!ok) throw new Error('Copia de Hogar no válida: tarea incompleta');
  }
  for (const l of d.logs) {
    const ok = isObj(l) && typeof l.id === 'string' && typeof l.taskId === 'string' && DATE.test(String(l.date));
    if (!ok) throw new Error('Copia de Hogar no válida: registro de tarea incompleto');
  }
  return {
    bills: (d.bills as Bill[]).map((b) => ({
      ...b,
      supply: isSupply(b.supply) ? b.supply : 'otro',
      company: String(b.company ?? '').slice(0, 60),
      paid: b.paid !== false,
      note: String(b.note ?? '').slice(0, 200),
    })),
    tasks: (d.tasks as MaintenanceTask[]).map((t) => ({ ...t, note: String(t.note ?? ''), archivedAt: t.archivedAt ?? null })),
    logs: (d.logs as TaskLog[]).map((l) => ({
      ...l,
      doneBy: isPerson(l.doneBy) ? l.doneBy : 'me',
      costCents: typeof l.costCents === 'number' ? l.costCents : null,
      note: String(l.note ?? ''),
    })),
  };
}

export const hogarData = {
  exportData: () => hogarRepo.exportAll(),
  importData: (data: unknown) => hogarRepo.importAll(parseHogarExport(data)),
  seed: () => hogarRepo.seed(),
};
