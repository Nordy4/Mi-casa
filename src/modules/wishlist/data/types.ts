import type { Person } from '@/core/lib/person';

export const ROOMS = [
  { id: 'salon', label: 'Salón' },
  { id: 'cocina', label: 'Cocina' },
  { id: 'dormitorio', label: 'Dormitorio' },
  { id: 'bano', label: 'Baño' },
  { id: 'despacho', label: 'Despacho' },
  { id: 'terraza', label: 'Terraza' },
  { id: 'general', label: 'Toda la casa' },
] as const;

export type RoomId = (typeof ROOMS)[number]['id'];
export const ROOM_LABEL = Object.fromEntries(ROOMS.map((r) => [r.id, r.label])) as Record<RoomId, string>;
export const isRoom = (v: unknown): v is RoomId => ROOMS.some((r) => r.id === v);

export type Priority = 'high' | 'medium' | 'low';
export const PRIORITIES: { id: Priority; label: string }[] = [
  { id: 'high', label: 'Lo antes posible' },
  { id: 'medium', label: 'Pronto' },
  { id: 'low', label: 'Algún día' },
];
export const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
export const isPriority = (v: unknown): v is Priority => v === 'high' || v === 'medium' || v === 'low';

export type WantedBy = Person | 'both';

/** Algo que queremos para la casa. El enlace es opcional (p. ej. "Sofá nuevo" sin elegir aún). */
export interface WishItem {
  id: string;
  title: string;
  /** '' = sin enlace. */
  url: string;
  imageUrl: string | null;
  site: string;
  /** Precio aproximado en céntimos, o null si no se sabe. */
  priceCents: number | null;
  room: RoomId;
  priority: Priority;
  wantedBy: WantedBy;
  note: string;
  /** Quién lo añadió (para avisar a la otra persona). null o ausente = no se sabe. */
  addedBy?: Person | null;
  /** Fecha (YYYY-MM-DD) en que se compró; null = pendiente. */
  boughtAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type WishItemInput = Omit<WishItem, 'id' | 'addedBy' | 'boughtAt' | 'createdAt' | 'updatedAt'>;

export interface WishlistExport {
  items: WishItem[];
}
