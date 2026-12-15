import { useLiveQuery } from 'dexie-react-hooks';
import { dexieTareasRepository } from './dexieRepository';
import type { TareasRepository } from './repository';

/**
 * Punto de entrada de datos para las pantallas del módulo Tareas.
 * Los hooks devuelven `undefined` mientras cargan.
 */
export const tareasRepo: TareasRepository = dexieTareasRepository;

export const useTareas = () => useLiveQuery(() => tareasRepo.listTasks(), []);
