import type { RouteObject } from 'react-router';
import { WishlistScreen } from './screens/WishlistScreen';

/** Rutas relativas a /wishlist. */
export const wishlistRoutes: RouteObject[] = [{ index: true, element: <WishlistScreen /> }];
