import { db } from '@/core/db/db';
import { newId, nowIso } from '@/core/lib/ids';
import type { TareasRepository } from './repository';
import type { Task, TaskInput } from './types';

const tasks = () => db.table<Task, string>('tareas_tasks');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Valida antes de guardar: título obligatorio y textos con longitud razonable. */
export function cleanTask(input: TaskInput): TaskInput {
  const title = input.title.replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!title) throw new Error('Escribe qué hay que hacer');
  return {
    title,
    note: input.note.trim().slice(0, 500),
    assignee: input.assignee,
    urgent: !!input.urgent,
    dueDate: input.dueDate && DATE_RE.test(input.dueDate) ? input.dueDate : null,
  };
}

export const dexieTareasRepository: TareasRepository = {
  async listTasks() {
    return tasks().orderBy('createdAt').reverse().toArray();
  },

  async addTask(input, addedBy) {
    const now = nowIso();
    await tasks().add({ id: newId(), ...cleanTask(input), addedBy, createdAt: now, updatedAt: now });
  },

  async updateTask(id, input) {
    await tasks().update(id, { ...cleanTask(input), updatedAt: nowIso() });
  },

  async deleteTask(id) {
    await tasks().delete(id);
  },

  async deleteTasks(ids) {
    await tasks().bulkDelete(ids);
  },

  async restoreTasks(list) {
    const now = nowIso();
    await tasks().bulkPut(list.map((t) => ({ ...t, updatedAt: now })));
  },

  async exportAll() {
    return { tasks: await tasks().toArray() };
  },

  async importAll(data) {
    await db.transaction('rw', tasks(), async () => {
      await tasks().clear();
      await tasks().bulkAdd(data.tasks);
    });
  },
};
