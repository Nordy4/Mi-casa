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
  /** Borra la tarea (al quitarla desde su ficha). */
  deleteTask(id: string): Promise<void>;
  /** Borra de una vez las tareas marcadas como hechas (papelera de la cabecera). */
  deleteTasks(ids: string[]): Promise<void>;
  /** Vuelve a poner tareas recién borradas (botón "Deshacer"). */
  restoreTasks(tasks: Task[]): Promise<void>;

  exportAll(): Promise<TareasExport>;
  importAll(data: TareasExport): Promise<void>;
}
