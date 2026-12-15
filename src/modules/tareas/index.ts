import { ListChecks } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types';
import { tareasRoutes } from './routes';
import { tareasSchema } from './data/schema';
import { tareasData } from './data/backup';
import { TareasWidget, useTareasBadge } from './components/TareasWidget';

export const tareasModule: ModuleDefinition = {
  id: 'tareas',
  name: 'Tareas',
  description: 'Lo que hay que hacer en casa',
  icon: ListChecks,
  color: 'bg-accent/15 text-accent',
  path: 'tareas',
  routes: tareasRoutes,
  widget: TareasWidget,
  useBadge: useTareasBadge,
  data: {
    schema: tareasSchema,
    ...tareasData,
  },
};
