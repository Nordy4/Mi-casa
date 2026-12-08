import { useLiveQuery } from 'dexie-react-hooks';
import { dexieCompraRepository } from './dexieRepository';
import type { CompraRepository } from './repository';

/**
 * Punto de entrada de datos para las pantallas del módulo Lista de la compra.
 * Los hooks devuelven `undefined` mientras cargan.
 */
export const compraRepo: CompraRepository = dexieCompraRepository;

export const useShoppingItems = () => useLiveQuery(() => compraRepo.listItems(), []);
export const useFrequentItems = () => useLiveQuery(() => compraRepo.listFrequent(), []);
