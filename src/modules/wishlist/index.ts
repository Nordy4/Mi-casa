import { Gift } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types';
import { wishlistRoutes } from './routes';
import { wishlistSchema } from './data/schema';
import { wishlistData } from './data/backup';
import { WishlistWidget } from './components/WishlistWidget';

export const wishlistModule: ModuleDefinition = {
  id: 'wishlist',
  name: 'Wishlist',
  description: 'Lo que queremos comprar para la casa',
  icon: Gift,
  color: 'bg-accent/15 text-accent',
  path: 'wishlist',
  routes: wishlistRoutes,
  widget: WishlistWidget,
  // Destino por defecto de lo que compartes desde otras apps (Android → Compartir → Mi casa).
  shareTarget: { path: '' },
  data: {
    schema: wishlistSchema,
    ...wishlistData,
  },
};
