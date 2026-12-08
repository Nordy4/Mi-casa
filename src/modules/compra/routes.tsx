import type { RouteObject } from 'react-router';
import { ShoppingListScreen } from './screens/ShoppingListScreen';

/** Rutas relativas a /compra. */
export const compraRoutes: RouteObject[] = [{ index: true, element: <ShoppingListScreen /> }];
