import { Receipt, Wrench } from 'lucide-react';
import { BottomTabs } from '@/core/components/BottomTabs';
import { hogarPaths } from '../paths';

export function HogarTabs() {
  return (
    <BottomTabs
      label="Secciones de Hogar"
      tabs={[
        { to: hogarPaths.bills, label: 'Facturas', icon: Receipt, end: true },
        { to: hogarPaths.maintenance, label: 'Mantenimiento', icon: Wrench },
      ]}
    />
  );
}
