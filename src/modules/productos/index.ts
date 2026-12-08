import { Package } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types';
import { productosRoutes } from './routes';
import { productosSchema } from './data/schema';
import { productosData } from './data/backup';
import { ProductosWidget } from './components/ProductosWidget';

export const productosModule: ModuleDefinition = {
  id: 'productos',
  name: 'Productos',
  description: 'Precios por supermercado y dónde comprar cada cosa',
  icon: Package,
  color: 'bg-accent/15 text-accent',
  path: 'productos',
  routes: productosRoutes,
  widget: ProductosWidget,
  data: {
    schema: productosSchema,
    ...productosData,
  },
};
