/** Rutas del módulo Hogar (absolutas, para enlaces y navegación). */
export const hogarPaths = {
  bills: '/hogar',
  maintenance: '/hogar/mantenimiento',
  task: (id: string) => `/hogar/mantenimiento/${encodeURIComponent(id)}`,
};
