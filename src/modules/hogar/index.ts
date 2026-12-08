import { Wrench } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types';
import { hogarRoutes } from './routes';
import { hogarSchema } from './data/schema';
import { hogarData } from './data/backup';
import { HogarWidget, useHogarBadge } from './components/HogarWidget';

export const hogarModule: ModuleDefinition = {
  id: 'hogar',
  name: 'Facturas y mantenimiento',
  description: 'Suministros y tareas periódicas de la casa',
  icon: Wrench,
  color: 'bg-accent/15 text-accent',
  path: 'hogar',
  routes: hogarRoutes,
  widget: HogarWidget,
  useBadge: useHogarBadge,
  data: {
    schema: hogarSchema,
    ...hogarData,
  },
};
