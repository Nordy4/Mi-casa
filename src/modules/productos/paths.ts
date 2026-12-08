/** Rutas del módulo Productos (absolutas, para enlaces y navegación). */
export const productosPaths = {
  list: '/productos',
  recommendations: '/productos/recomendaciones',
  product: (id: string) => `/productos/producto/${encodeURIComponent(id)}`,
};
