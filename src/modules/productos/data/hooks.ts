import { useLiveQuery } from 'dexie-react-hooks';
import { recommend } from '../lib/recommend';
import { dexieProductosRepository } from './dexieRepository';
import type { ProductosRepository } from './repository';

/**
 * Punto de entrada de datos para las pantallas del módulo Productos.
 * Los hooks devuelven `undefined` mientras cargan.
 */
export const productosRepo: ProductosRepository = dexieProductosRepository;

export const useStores = () => useLiveQuery(() => productosRepo.listStores(), []);

/** Productos, supermercados, precios y la recomendación de cada producto, todo de una vez. */
export const useCatalog = () =>
  useLiveQuery(async () => {
    const [products, stores, prices] = await Promise.all([
      productosRepo.listProducts(),
      productosRepo.listStores(),
      productosRepo.listPrices(),
    ]);
    return { products, stores, prices, recommendations: recommend(products, stores, prices) };
  }, []);

export const useProduct = (id: string) =>
  useLiveQuery(async () => {
    const [product, stores, prices] = await Promise.all([
      productosRepo.getProduct(id),
      productosRepo.listStores(),
      productosRepo.listPrices(id),
    ]);
    if (!product || product.archivedAt) return null;
    return { product, stores, prices, recommendation: recommend([product], stores, prices)[0] };
  }, [id]);
