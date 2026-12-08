/**
 * Tablas Dexie del módulo Hogar (facturas y mantenimiento). Prefijo obligatorio `hogar_`.
 * Si cambias algo aquí, sube DB_VERSION en src/core/db/setup.ts.
 */
export const hogarSchema = {
  hogar_bills: 'id, date',
  hogar_tasks: 'id',
  hogar_task_log: 'id, taskId',
};
