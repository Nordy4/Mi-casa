import {
  Building2,
  Droplet,
  Flame,
  House,
  Landmark,
  Receipt,
  ShieldCheck,
  Smartphone,
  Wifi,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { SupplyId } from '../data/types';

export const SUPPLY_ICON: Record<SupplyId, LucideIcon> = {
  luz: Zap,
  agua: Droplet,
  gas: Flame,
  internet: Wifi,
  movil: Smartphone,
  comunidad: Building2,
  seguro: ShieldCheck,
  impuestos: Landmark,
  vivienda: House,
  otro: Receipt,
};
