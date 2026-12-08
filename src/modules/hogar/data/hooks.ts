import { useLiveQuery } from 'dexie-react-hooks';
import { dueState, withStatus } from '../lib/dates';
import { dexieHogarRepository } from './dexieRepository';
import type { HogarRepository } from './repository';
import type { TaskWithStatus } from './types';

/**
 * Punto de entrada de datos para las pantallas del módulo Hogar.
 * Los hooks devuelven `undefined` mientras cargan.
 */
export const hogarRepo: HogarRepository = dexieHogarRepository;

export const useBills = () => useLiveQuery(() => hogarRepo.listBills(), []);

const ORDER = { overdue: 0, soon: 1, ok: 2, unknown: 3 } as const;

/** Tareas con su última vez y próxima fecha, por urgencia (vencidas primero, sin registrar al final). */
export const useTasks = () =>
  useLiveQuery(async (): Promise<TaskWithStatus[]> => {
    const [tasks, logs] = await Promise.all([hogarRepo.listTasks(), hogarRepo.listLogs()]);
    return tasks
      .map((t) => withStatus(t, logs))
      .sort(
        (a, b) =>
          ORDER[dueState(a.nextDue)] - ORDER[dueState(b.nextDue)] ||
          (a.nextDue ?? '').localeCompare(b.nextDue ?? '') ||
          a.name.localeCompare(b.name),
      );
  }, []);

export const useTask = (id: string) =>
  useLiveQuery(async () => {
    const task = await hogarRepo.getTask(id);
    if (!task) return null;
    const logs = await hogarRepo.listLogs(id);
    return { task: withStatus(task, logs), logs };
  }, [id]);
