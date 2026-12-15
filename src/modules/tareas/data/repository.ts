import type { Person } from '@/core/lib/person';
import type { TareasExport, Task, TaskInput } from './types';

/**
 * Contrato de acceso a datos del módulo Tareas.
 * Las pantallas no lo usan directamente: pasan por `hooks.ts`.
 */
export interface TareasRepository {
  listTasks(): Promise<Task[]>;
  addTask(input: TaskInput, addedBy: Person): Promise<void>;
  updateTask(id: string, input: TaskInput): Promise<void>;
  /** Borra la tarea (al hacerla o al quitarla). */
  deleteTask(id: string): Promise<void>;
  /** Vuelve a poner una tarea recién borrada (botón "Deshacer"). */
  restoreTask(task: Task): Promise<void>;

  exportAll(): Promise<TareasExport>;
  importAll(data: TareasExport): Promise<void>;
}
