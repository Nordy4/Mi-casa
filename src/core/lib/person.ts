import { useSyncExternalStore } from 'react';

/**
 * Las dos personas de la casa. En la UI se llaman siempre con `PERSON_LABEL` (nunca "Yo"/"Pareja"
 * a mano) y van con su color y su nombre al lado (`PersonDot`), nunca solo el color.
 */
export type Person = 'me' | 'partner';

export const PEOPLE: Person[] = ['me', 'partner'];

export const PERSON_LABEL: Record<Person, string> = { me: 'Goyo', partner: 'Bebé' };

/** Mismos valores que --color-me / --color-partner de index.css. */
export const PERSON_COLOR: Record<Person, string> = { me: '#9d7bf5', partner: '#8ccbf7' };

export function isPerson(v: unknown): v is Person {
  return v === 'me' || v === 'partner';
}

/**
 * Quién usa ESTE dispositivo (se guarda en localStorage, no se sincroniza: cada móvil el suyo).
 * Es el valor por defecto de "añadido por", "lo hizo"… Se cambia en Ajustes.
 */
const KEY = 'mi-casa:person';
const listeners = new Set<() => void>();

/** La persona elegida en Ajustes, o null si nadie lo ha elegido todavía en este dispositivo. */
export function getChosenPerson(): Person | null {
  try {
    const v = localStorage.getItem(KEY);
    return isPerson(v) ? v : null;
  } catch {
    return null;
  }
}

export function getDevicePerson(): Person {
  return getChosenPerson() ?? 'me';
}

export function setDevicePerson(p: Person): void {
  try {
    localStorage.setItem(KEY, p);
  } catch {
    /* sin almacenamiento: se queda el valor por defecto */
  }
  listeners.forEach((fn) => fn());
}

export function subscribeDevicePerson(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useDevicePerson(): Person {
  return useSyncExternalStore(subscribeDevicePerson, getDevicePerson, () => 'me');
}
