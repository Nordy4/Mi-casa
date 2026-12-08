import type {
  Bill,
  BillInput,
  HogarExport,
  MaintenanceTask,
  TaskInput,
  TaskLog,
  TaskLogInput,
} from './types';

/**
 * Contrato de acceso a datos del módulo Hogar.
 * Las pantallas no lo usan directamente: pasan por `hooks.ts`.
 */
export interface HogarRepository {
  /** Facturas, las más recientes primero. */
  listBills(): Promise<Bill[]>;
  addBill(input: BillInput): Promise<void>;
  updateBill(id: string, input: BillInput): Promise<void>;
  deleteBill(id: string): Promise<void>;

  /** Tareas no archivadas. */
  listTasks(): Promise<MaintenanceTask[]>;
  getTask(id: string): Promise<MaintenanceTask | undefined>;
  addTask(input: TaskInput): Promise<void>;
  updateTask(id: string, input: TaskInput): Promise<void>;
  archiveTask(id: string): Promise<void>;

  listLogs(taskId?: string): Promise<TaskLog[]>;
  addLog(taskId: string, input: TaskLogInput): Promise<void>;
  deleteLog(id: string): Promise<void>;

  seed(): Promise<void>;
  exportAll(): Promise<HogarExport>;
  importAll(data: HogarExport): Promise<void>;
}
