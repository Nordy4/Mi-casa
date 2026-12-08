import { useLiveQuery } from 'dexie-react-hooks';
import { dexieWishlistRepository } from './dexieRepository';
import type { WishlistRepository } from './repository';

/**
 * Punto de entrada de datos para las pantallas del módulo Wishlist.
 * Los hooks devuelven `undefined` mientras cargan.
 */
export const wishlistRepo: WishlistRepository = dexieWishlistRepository;

export const useWishItems = () => useLiveQuery(() => wishlistRepo.listItems(), []);
