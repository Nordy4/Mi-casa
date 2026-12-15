import { isPerson } from '@/core/lib/person';
import { tareasRepo } from './hooks';
import type { TareasExport, Task } from './types';

const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Comprobación del formato antes de sustituir los datos. */
export function parseTareasExport(data: unknown): TareasExport {
  const list = (data as { tasks?: unknown } | null)?.tasks;
  if (!Array.isArray(list)) throw new Error('Copia de Tareas no válida: falta "tasks"');
  for (const t of list) {
    const ok = t && typeof t === 'object' && typeof t.id === 'string' && typeof t.title === 'string';
    if (!ok) throw new Error('Copia de Tareas no válida: tarea incompleta');
  }
  return {
    tasks: (list as Task[]).map((t) => ({
      ...t,
      title: t.title.slice(0, 200),
      note: String(t.note ?? '').slice(0, 500),
      assignee: isPerson(t.assignee) || t.assignee === 'both' ? t.assignee : 'both',
      addedBy: isPerson(t.addedBy) ? t.addedBy : 'me',
      urgent: !!t.urgent,
      dueDate: isDate(t.dueDate) ? t.dueDate : null,
    })),
  };
}

export const tareasData = {
  exportData: () => tareasRepo.exportAll(),
  importData: (data: unknown) => tareasRepo.importAll(parseTareasExport(data)),
};
