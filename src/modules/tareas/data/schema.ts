/**
 * Tablas Dexie del módulo Tareas. Prefijo obligatorio `tareas_`.
 * Si cambias algo aquí, sube DB_VERSION en src/core/db/setup.ts.
 */
export const tareasSchema = {
  tareas_tasks: 'id, createdAt',
};
