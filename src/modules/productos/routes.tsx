import type { RouteObject } from 'react-router';
import { ProductsScreen } from './screens/ProductsScreen';
import { ProductScreen } from './screens/ProductScreen';
import { RecommendationsScreen } from './screens/RecommendationsScreen';

/** Rutas relativas a /productos (ver paths.ts). */
export const productosRoutes: RouteObject[] = [
  { index: true, element: <ProductsScreen /> },
  { path: 'recomendaciones', element: <RecommendationsScreen /> },
  { path: 'producto/:id', element: <ProductScreen /> },
];
