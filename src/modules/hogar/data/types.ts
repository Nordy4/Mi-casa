import type { Person } from '@/core/lib/person';

// ---------- Facturas ----------

export const SUPPLIES = [
  { id: 'luz', label: 'Luz' },
  { id: 'agua', label: 'Agua' },
  { id: 'gas', label: 'Gas' },
  { id: 'internet', label: 'Internet' },
  { id: 'movil', label: 'Móvil' },
  { id: 'comunidad', label: 'Comunidad' },
  { id: 'seguro', label: 'Seguro' },
  { id: 'impuestos', label: 'IBI / tasas' },
  { id: 'vivienda', label: 'Alquiler / hipoteca' },
  { id: 'otro', label: 'Otro' },
] as const;

export type SupplyId = (typeof SUPPLIES)[number]['id'];
export const SUPPLY_LABEL = Object.fromEntries(SUPPLIES.map((s) => [s.id, s.label])) as Record<SupplyId, string>;
export const isSupply = (v: unknown): v is SupplyId => SUPPLIES.some((s) => s.id === v);

/** Una factura o recibo de la casa. */
export interface Bill {
  id: string;
  supply: SupplyId;
  /** Compañía: "Iberdrola", "Canal de Isabel II"… ('' = sin poner). */
  company: string;
  amountCents: number;
  /** Fecha de la factura o del cargo (YYYY-MM-DD). */
  date: string;
  paid: boolean;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export type BillInput = Omit<Bill, 'id' | 'createdAt' | 'updatedAt'>;

// ---------- Mantenimiento ----------

/** Tarea periódica de la casa (revisar la caldera, limpiar filtros…). Borrar = archivar. */
export interface MaintenanceTask {
  id: string;
  name: string;
  /** Cada cuántos meses toca. */
  everyMonths: number;
  note: string;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Pick<MaintenanceTask, 'name' | 'everyMonths' | 'note'>;

/** Cada vez que se hizo una tarea. La última fecha marca cuándo toca la siguiente. */
export interface TaskLog {
  id: string;
  taskId: string;
  /** YYYY-MM-DD */
  date: string;
  doneBy: Person;
  /** Coste (técnico, recambio…) en céntimos, o null. */
  costCents: number | null;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskLogInput = Pick<TaskLog, 'date' | 'doneBy' | 'costCents' | 'note'>;

/** Tarea con lo calculado a partir de su historial. */
export interface TaskWithStatus extends MaintenanceTask {
  lastDoneAt: string | null;
  /** null = nunca registrada (no se sabe cuándo toca). */
  nextDue: string | null;
}

export interface HogarExport {
  bills: Bill[];
  tasks: MaintenanceTask[];
  logs: TaskLog[];
}
