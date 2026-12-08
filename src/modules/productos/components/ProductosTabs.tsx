import { Package, Sparkles } from 'lucide-react';
import { BottomTabs } from '@/core/components/BottomTabs';
import { productosPaths } from '../paths';

export function ProductosTabs() {
  return (
    <BottomTabs
      label="Secciones de Productos"
      tabs={[
        { to: productosPaths.list, label: 'Productos', icon: Package, end: true },
        { to: productosPaths.recommendations, label: 'Dónde comprar', icon: Sparkles },
      ]}
    />
  );
}
