import type { RouteObject } from 'react-router';
import { TareasScreen } from './screens/TareasScreen';

/** Rutas relativas a /tareas. */
export const tareasRoutes: RouteObject[] = [{ index: true, element: <TareasScreen /> }];
