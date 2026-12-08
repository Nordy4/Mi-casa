import { ShoppingCart } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types';
import { compraRoutes } from './routes';
import { compraSchema } from './data/schema';
import { compraData } from './data/backup';
import { CompraWidget, useCompraBadge } from './components/CompraWidget';

export const compraModule: ModuleDefinition = {
  id: 'compra',
  name: 'Lista de la compra',
  description: 'Lo que falta en casa, por pasillos',
  icon: ShoppingCart,
  color: 'bg-accent/15 text-accent',
  path: 'compra',
  routes: compraRoutes,
  widget: CompraWidget,
  useBadge: useCompraBadge,
  data: {
    schema: compraSchema,
    ...compraData,
  },
};
