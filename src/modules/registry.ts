import type { ModuleDefinition } from '@/core/types';
import { compraModule } from './compra';
import { wishlistModule } from './wishlist';
import { hogarModule } from './hogar';
import { productosModule } from './productos';
import { tareasModule } from './tareas';

/**
 * Registro central de módulos. El orden del array es el de las tarjetas del Panel y el de la
 * barra lateral (lo más usado a diario primero: la lista de la compra).
 *
 * Para añadir un módulo: crea src/modules/<id>/index.ts exportando un
 * ModuleDefinition y añádelo aquí. Ver CLAUDE.md → "Cómo añadir un módulo".
 */
export const modules: ModuleDefinition[] = [compraModule, tareasModule, productosModule, hogarModule, wishlistModule];
