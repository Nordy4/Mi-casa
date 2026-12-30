# Mi casa

PWA para gestionar el hogar entre dos (Goyo y Bebé). Módulos:

- **Lista de la compra** — por pasillos, con productos habituales y "al carro".
- **Productos** — precio de cada producto en cada supermercado y recomendación de dónde comprarlo
  (el más barato o tu supermercado preferido).
- **Facturas y mantenimiento** — facturas de suministros (luz, agua, internet…) y tareas periódicas
  de la casa con aviso cuando toca.
- **Wishlist** — lo que queremos comprar para la casa (enlace, foto, precio, estancia, prioridad).

Vite + React + TypeScript + Tailwind · IndexedDB (Dexie) · sincronización con Supabase ·
funciona offline · instalable. Misma infraestructura que Mis gestiones.

## Desarrollo

```bash
npm install
npm run dev       # http://localhost:5173 (y la IP de tu PC en la red local)
npm run build     # genera dist/
npm run preview   # sirve dist/ (prueba de PWA/offline)
```

## Nube (Supabase)

1. Crea un proyecto en Supabase (distinto del de Mis gestiones).
2. SQL Editor → pega `supabase/schema.sql` → Run.
3. Pon la URL y la clave *publishable* en `supabase.config.ts`, `vercel.json` y
   `.github/workflows/supabase-keepalive.yml`.
4. Crea el usuario en Authentication → Users (no hay registro público) y despliega la Edge Function
   `supabase/functions/link-preview`, y otra llamada `notify` (avisos en el móvil) con `supabase/functions/notify`.

Sin esto la app funciona igual, solo en el dispositivo.

## Despliegue

Igual que Mis gestiones: Vercel (`vercel.json`) o GitHub Pages
(`.github/workflows/deploy-pages.yml`). Arquitectura y cómo añadir módulos: [CLAUDE.md](CLAUDE.md).
