import type { Person } from '@/core/lib/person';

/** A quién le toca: una persona o 'both' (cualquiera de los dos). */
export type Assignee = Person | 'both';

/** Una tarea pendiente de la casa que alguno de los dos ha apuntado. Al hacerla se borra. */
export interface Task {
  id: string;
  title: string;
  note: string;
  assignee: Assignee;
  addedBy: Person;
  urgent: boolean;
  /** Fecha límite (YYYY-MM-DD) o null si no corre prisa. */
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Pick<Task, 'title' | 'note' | 'assignee' | 'urgent' | 'dueDate'>;

export interface TareasExport {
  tasks: Task[];
}
