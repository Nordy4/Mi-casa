# Mi casa — guía para Claude

PWA personal para gestionar el hogar (uso en Android, una mano, modo oscuro), compartida por dos
personas. Misma infraestructura que **Mis gestiones** ("Mi Vida"): un **hub de módulos**, una tarjeta
en el inicio por módulo. Módulos: **Lista de la compra** (`compra`), **Tareas** (`tareas`), **Productos**
(`productos`), **Facturas y mantenimiento** (`hogar`) y **Wishlist** (`wishlist`).
Idioma de la UI y de los comentarios: **español**.

## Stack

- Vite 8 + React 19 + TypeScript 7 (`tsc -b` solo comprueba tipos, `noEmit`).
- Tailwind CSS 4 vía `@tailwindcss/vite`. Tokens de color en `src/index.css` (`@theme`):
  `bg`, `surface`, `surface-2`, `border`, `text`, `muted`, `accent`, `accent-strong`, `accent-ink`,
  `danger`, `me`, `partner`. Usa siempre estos tokens en vez de colores sueltos.
- Estética "Panel" de Mis gestiones con otro acento: fondo casi negro verdoso `#0b0d0c`, tarjetas
  sólidas y **verde menta `#5fd4a0`** como único acento (sobre él, texto oscuro `text-accent-ink`).
  Fuentes con @fontsource (offline): Inter (`font-sans`) y Space Grotesk (`font-display`, `num`).
- Logo "Casa" (tejado + paredes + punto): mismo dibujo en `public/favicon.svg`,
  `core/components/AppLogo.tsx` y `scripts/generate-icons.ps1` (`npm run icons`). Si cambias uno, cambia los otros.
- Barra lateral (`pages/AppShell.tsx` + `pages/ModuleNav.tsx`), Panel (`HomeScreen`, saluda a quien usa el dispositivo: **Goyo** o **Bebé**),
  React Router 8 con `createHashRouter`, `base: './'`.
- IndexedDB con Dexie 4 + `dexie-react-hooks`, sincronizado con Supabase. PWA con `vite-plugin-pwa`.
- Iconos: `lucide-react`.

## Comandos

- `npm run dev` (con `--host`), `npm run build`, `npm run preview`, `npm run typecheck`, `npm run icons`.

En esta máquina Node y Git pueden no estar en el PATH de la shell de Claude. Refresca el PATH con:
`$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")`.
Git viene con GitHub Desktop: `C:\Users\Jordi\AppData\Local\GitHubDesktop\app-*\resources\app\git\cmd\git.exe`.
Haz push **solo cuando el usuario lo pida**.

## Arquitectura

```
supabase.config.ts       URL y clave publishable del proyecto Supabase de Mi casa (lo usan app y CSP)
src/
├─ main.tsx / App.tsx    arranque (BD, share target, tareas, sync) y router
├─ core/                 lo compartido (no conoce ningún módulo concreto)
│  ├─ types.ts           ModuleDefinition / ModuleData
│  ├─ db/                Dexie 'mi-casa', setup (DB_VERSION), backup
│  ├─ sync/              sincronización con Supabase
│  ├─ push/              avisos: suscripción del dispositivo (push.ts) y cola de envío (outbox.ts)
│  ├─ components/        Screen, Button, Sheet, Field, MoneyField, BottomTabs, WidgetCard,
│  │                     Chips (ChipPicker/FilterChips), Person (PersonDot/PersonPicker)…
│  └─ lib/               ids, format (centsToInput…), links, shareTarget, moduleTasks, person
├─ pages/                Panel, Ajustes (+ "¿Quién usa este dispositivo?"), barra lateral
└─ modules/
   ├─ registry.ts        orden: compra, tareas, productos, hogar, wishlist
   └─ <id>/              index.ts, routes.tsx, screens/, components/, data/, lib/
```

### Capa de datos (regla clave)

- `data/types.ts`, `data/schema.ts` (tablas con prefijo `<id>_`), `data/repository.ts` (contrato),
  `data/dexieRepository.ts` (único que importa `@/core/db/db`), `data/hooks.ts`, `data/backup.ts`.
- **Pantallas y componentes solo importan de `data/hooks.ts` y `data/types.ts`.** Nunca Dexie.
- **Si cambias cualquier `schema`, sube `DB_VERSION` en `src/core/db/setup.ts`.** `upgrade` idempotente.
- Dinero siempre en **céntimos enteros** (`formatMoney`, `parseMoneyToCents`, `centsToInput`).
- Copia de seguridad: `{ app: 'mi-casa', … }`; `importData` valida antes de borrar.

### Dos personas (`core/lib/person.ts`)

- `Person = 'me' | 'partner'`, en la UI **Goyo** y **Bebé** (`PERSON_LABEL`), colores `--color-me`
  morado y `--color-partner` azul pastel. Siempre con nombre (`PersonDot`), nunca solo color.
- **Quién usa este dispositivo**: `useDevicePerson()` (localStorage, no se sincroniza; se elige en
  Ajustes). Es el valor por defecto de "añadido por", "lo hizo", "lo quiere".
- Los dos usan **la misma cuenta** de Supabase en sus móviles (no hay usuarios separados).

### Sincronización con Supabase (`src/core/sync/`)

Igual que Mis gestiones: primero local, tabla genérica `sync_records` con RLS por usuario
(`supabase/schema.sql`, re-ejecutable), se sincronizan solas todas las tablas de los módulos.
**Proyecto propio, distinto del de Mis gestiones**: "Mi casa", ref `xgasthqgvnfrqpmawcmf`
(org Nordy, eu-west-1, plan gratuito), configurado en `supabase.config.ts`. Si cambia la URL,
cámbiala también en `vercel.json` (CSP) y `.github/workflows/supabase-keepalive.yml` (ping cada 3
días para que el plan gratuito no lo pause). Esquema aplicado con la migración `mi_casa_sync_schema`
(= `supabase/schema.sql`). Edge Function `link-preview` desplegada (verifica JWT **y** rol
`authenticated`). Hay conector MCP de Supabase: SQL con `apply_migration` (y refleja el cambio en
`supabase/schema.sql`), funciones con `deploy_edge_function`; tras cambios, `get_advisors`.
Los usuarios se crean a mano en el panel (Authentication → Users): no hay registro público.

### Avisos (Web Push, `src/core/push/`)

- Al añadir a la wishlist se avisa a los móviles de **la otra persona**; si no se sabe quién lo añadió
  (`addedBy` null: nadie ha elegido persona en ese dispositivo) o no se entrega a ninguno, a **todos**.
- `addItem` llama a `queueNotice(tabla, id)` en la misma transacción; el motor de sync envía la cola
  **después** de subir. Editar, comprar, borrar e importar copias no avisan.
- Edge Function `notify` (`supabase/functions/notify`): lee el registro ya sincronizado, redacta el
  texto y envía. Para avisar de otro módulo: añade su tabla a `NOTICES` y llama a `queueNotice`.
- `push_subscriptions`: un móvil por fila, con su `person`. `push_config`: claves VAPID, generadas
  por la función la primera vez; solo las lee el servidor. Si se borran, hay que reactivar los avisos en cada móvil.
- Se activa en Ajustes → Notificaciones. `public/push-sw.js` muestra el aviso y abre la wishlist. En
  `npm run dev` no hay service worker: prueba con `npm run build` + `npm run preview`.

### Módulo Lista de la compra (`compra`)

- Ruta `/compra`. Tablas `compra_items` (`name`, `quantity` texto libre, `category`, `checked`,
  `addedBy`) y `compra_frequent` (habituales: id = nombre normalizado, `category`, `count`).
- Añadir desde la barra inferior: "2 leche" / "pan x2" separan la cantidad (`splitQuantity`). La
  categoría (pasillo) se recuerda del habitual o se deduce por palabras clave (`lib/guess.ts`).
  Si ya está pendiente no se duplica. Mientras escribes salen sugerencias de habituales.
- Lista por pasillos (orden de `CATEGORIES`); el círculo lo pasa a "En el carro"; tocar el nombre
  edita (nombre, cantidad, pasillo, quitar). **Carrito de la cabecera** (petición del usuario): vacío
  = marca toda la lista (`checkAll`); en cuanto hay algo marcado se ve lleno (verde, acento) y al pulsarlo
  quita de la lista lo marcado (`clearChecked`, sin confirmación). Se desmarca con el círculo.
  "Añadir rápido" = habituales que no están en la lista.

### Módulo Tareas (`tareas`)

- Ruta `/tareas`. Tabla `tareas_tasks`: `title`, `note`, `assignee` (`me`/`partner`/`both`),
  `addedBy`, `urgent`, `dueDate` (o null). Solo hay pendientes.
- Barra inferior para añadir rápido (para "Los dos", o para la persona del filtro activo); el botón
  de ajustes abre `TaskSheet` con detalles. Tocar una tarea la edita. **El círculo = hecha y se
  borra** (petición del usuario: sin historial ni pestaña de hechas), con un aviso "Deshacer" de
  5 s (`restoreTask`). Filtro "Para Goyo/Bebé" (incluye las de los dos). Orden (`lib/order.ts`):
  vencidas, urgentes, por fecha límite, más nuevas.
- Barra lateral: vencidas (ámbar) o número de pendientes. Distinto de las tareas **periódicas**
  de mantenimiento, que viven en `hogar`.

### Módulo Productos (`productos`)

- Pestañas (`ProductosTabs`): **Productos** (`/productos`) y **Dónde comprar**
  (`/productos/recomendaciones`); ficha `/productos/producto/:id` (`paths.ts`).
- Tablas: `productos_stores` (supermercados que añade el usuario, `order`, borrar = archivar),
  `productos_products` (`name`, `category` de `core/lib/categories.ts`, `format`, `preferredStoreId`,
  `note`, `archivedAt`) y `productos_prices` (id fijo `<productId>:<storeId>`, `priceCents`).
- **Recomendación** (`lib/recommend.ts`, petición del usuario): si el producto tiene supermercado
  **preferido** (★ en la ficha), sale en ese aunque no sea el más barato (y se indica dónde es más
  barato); si no, en el más barato (empate: orden de supermercados). Sin precios → "Sin precios".
- Supermercados: icono de tienda en la cabecera (`StoresSheet`: añadir, renombrar, ordenar, borrar;
  borrar quita la preferencia de sus productos). Al crear un producto se abre su ficha para los precios.
- Las categorías viven en `core/lib/categories.ts` (compartidas con Lista de la compra).

### Módulo Facturas y mantenimiento (`hogar`)

- Pestañas (`HogarTabs`): **Facturas** (`/hogar`) y **Mantenimiento** (`/hogar/mantenimiento`);
  detalle de tarea `/hogar/mantenimiento/:id` (`paths.ts`).
- `hogar_bills`: `supply` (luz, agua, gas, internet…), `company`, `amountCents`, `date`, `paid`, `note`.
  Pantalla: total y media de los últimos 12 meses, sin pagar, última de cada suministro con la
  variación frente a la anterior, e historial por mes. Al añadir se propone la última compañía.
- `hogar_tasks` (`name`, `everyMonths`, `note`, `archivedAt`: borrar = archivar) y `hogar_task_log`
  (`taskId`, `date`, `doneBy`, `costCents`, `note`). **La última vez se calcula del historial**
  (no se guarda); próxima = última + `everyMonths` (`lib/dates.ts`). Estado: vencida (rojo), en el
  próximo mes (ámbar), al día o "Sin registrar". Seed con tareas típicas e ids fijos `tarea-<slug>`.
- Barra lateral: número de tareas vencidas (ámbar).

### Módulo Wishlist (`wishlist`)

- Ruta `/wishlist`. Tabla `wishlist_items`: `title`, `url` (opcional, '' = sin enlace), `imageUrl`,
  `site`, `priceCents` (o null), `room`, `priority` (`high`/`medium`/`low`), `wantedBy`
  (`me`/`partner`/`both`), `note`, `addedBy` (quién lo añadió, o null), `boughtAt` (null = pendiente).
- **Destino por defecto del menú Compartir** de Android (`shareTarget` sin `accepts`). Vista previa
  del enlace con `fetchLinkPreview` (solo con sesión).
- Pestañas Pendiente/Comprado, filtro por estancia, total estimado. ✓ marca como comprado hoy.

## Seguridad

- **Nunca** una clave secret/service_role en el código ni en Git. Solo la publishable.
- Todo `href`/`src` con datos de usuario pasa por `safeHttpUrl` (core/lib/links).
- CSP en `vite.config.ts` (usa `supabase.config.ts`) y en `vercel.json`.
- Workflows: acciones fijadas por SHA y permisos mínimos.

## Convenciones de UI

- Mobile-first, `max-w-xl`, objetivos táctiles ≥ 44px. Toda pantalla usa `<Screen>` con `backTo`
  salvo el inicio; acciones principales en `footer`. Formularios en `<Sheet>` / `<ConfirmSheet>`.
- Rutas en español.

## Cómo añadir un módulo nuevo

1. Crea `src/modules/<id>/` con la forma de los existentes (`index.ts`, `routes.tsx`, `screens/`, `data/`).
2. Tablas con prefijo `<id>_`; `exportData`/`importData` (y `seed` si hace falta) en `data`.
3. `ModuleDefinition` con `widget` (tarjeta del Panel con `WidgetCard`) y opcional `useBadge`.
4. Añádelo a `src/modules/registry.ts` y sube `DB_VERSION`.
5. `npm run build` y prueba.

Un módulo nunca importa de otro módulo. Lo compartido va a `src/core/`.

## Flujo de trabajo

- Commits pequeños por fase o funcionalidad, mensajes en español.
- Antes de commitear: `npm run build` sin errores.
