import { db } from '@/core/db/db';
import { newId, nowIso } from '@/core/lib/ids';
import type { HogarRepository } from './repository';
import type { Bill, BillInput, MaintenanceTask, TaskInput, TaskLog } from './types';

const bills = () => db.table<Bill, string>('hogar_bills');
const tasks = () => db.table<MaintenanceTask, string>('hogar_tasks');
const logs = () => db.table<TaskLog, string>('hogar_task_log');

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function cleanBill(input: BillInput): BillInput {
  if (!DATE.test(input.date)) throw new Error('Fecha no válida');
  if (!Number.isInteger(input.amountCents) || input.amountCents < 0) throw new Error('Importe no válido');
  return { ...input, company: input.company.trim().slice(0, 60), note: input.note.trim().slice(0, 200) };
}

function cleanTask(input: TaskInput): TaskInput {
  const name = input.name.replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!name) throw new Error('Escribe el nombre de la tarea');
  const everyMonths = Math.min(120, Math.max(1, Math.round(input.everyMonths)));
  return { name, everyMonths, note: input.note.trim().slice(0, 200) };
}

/**
 * Tareas típicas de una casa. Ids fijos (`tarea-<slug>`) para que dos dispositivos que hacen el
 * seed antes de sincronizar no las dupliquen.
 */
const SEED_TASKS: [string, string, number][] = [
  ['caldera', 'Revisión de la caldera', 12],
  ['aire', 'Limpiar filtros del aire acondicionado', 6],
  ['campana', 'Limpiar filtro de la campana', 3],
  ['lavadora', 'Limpieza de la lavadora (programa caliente)', 1],
  ['lavavajillas', 'Limpiar filtro del lavavajillas', 1],
  ['frigorifico', 'Limpiar el frigorífico', 3],
  ['humo', 'Probar el detector de humo', 6],
  ['colchon', 'Girar el colchón', 6],
];

export const dexieHogarRepository: HogarRepository = {
  // ---------- Facturas ----------
  async listBills() {
    return bills().orderBy('date').reverse().toArray();
  },
  async addBill(input) {
    const now = nowIso();
    await bills().add({ id: newId(), ...cleanBill(input), createdAt: now, updatedAt: now });
  },
  async updateBill(id, input) {
    await bills().update(id, { ...cleanBill(input), updatedAt: nowIso() });
  },
  async deleteBill(id) {
    await bills().delete(id);
  },

  // ---------- Mantenimiento ----------
  async listTasks() {
    return (await tasks().toArray()).filter((t) => !t.archivedAt);
  },
  async getTask(id) {
    return tasks().get(id);
  },
  async addTask(input) {
    const now = nowIso();
    await tasks().add({ id: newId(), ...cleanTask(input), archivedAt: null, createdAt: now, updatedAt: now });
  },
  async updateTask(id, input) {
    await tasks().update(id, { ...cleanTask(input), updatedAt: nowIso() });
  },
  async archiveTask(id) {
    const now = nowIso();
    await tasks().update(id, { archivedAt: now, updatedAt: now });
  },

  async listLogs(taskId) {
    const list = taskId ? await logs().where('taskId').equals(taskId).toArray() : await logs().toArray();
    return list.sort((a, b) => b.date.localeCompare(a.date));
  },
  async addLog(taskId, input) {
    if (!DATE.test(input.date)) throw new Error('Fecha no válida');
    const now = nowIso();
    await logs().add({
      id: newId(),
      taskId,
      ...input,
      costCents: input.costCents !== null && input.costCents >= 0 ? Math.round(input.costCents) : null,
      note: input.note.trim().slice(0, 200),
      createdAt: now,
      updatedAt: now,
    });
  },
  async deleteLog(id) {
    await logs().delete(id);
  },

  async seed() {
    const now = nowIso();
    await tasks().bulkPut(
      SEED_TASKS.map(([slug, name, everyMonths]) => ({
        id: `tarea-${slug}`,
        name,
        everyMonths,
        note: '',
        archivedAt: null,
        createdAt: now,
        updatedAt: now,
      })),
    );
  },

  async exportAll() {
    return { bills: await bills().toArray(), tasks: await tasks().toArray(), logs: await logs().toArray() };
  },
  async importAll(data) {
    await db.transaction('rw', bills(), tasks(), logs(), async () => {
      await Promise.all([bills().clear(), tasks().clear(), logs().clear()]);
      await bills().bulkAdd(data.bills);
      await tasks().bulkAdd(data.tasks);
      await logs().bulkAdd(data.logs);
    });
  },
};
