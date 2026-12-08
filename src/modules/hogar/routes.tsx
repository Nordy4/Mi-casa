import type { RouteObject } from 'react-router';
import { BillsScreen } from './screens/BillsScreen';
import { MaintenanceScreen } from './screens/MaintenanceScreen';
import { TaskScreen } from './screens/TaskScreen';

/** Rutas relativas a /hogar (ver paths.ts). */
export const hogarRoutes: RouteObject[] = [
  { index: true, element: <BillsScreen /> },
  { path: 'mantenimiento', element: <MaintenanceScreen /> },
  { path: 'mantenimiento/:id', element: <TaskScreen /> },
];
