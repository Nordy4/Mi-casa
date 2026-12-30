# Avisos al añadir a la wishlist

**Intención:** enterarse de lo que añade la otra persona sin abrir la app.

## Comportamiento
- Ajustes → Notificaciones: se activa en cada móvil, confirmando antes quién lo usa.
- Al añadir un producto se avisa a los móviles de la otra persona («Goyo ha añadido a la wishlist»,
  con el nombre y el precio). Al tocar el aviso se abre la wishlist.
- Si no se sabe quién lo añadió, o la otra persona no tiene ningún móvil con avisos (o no se le pudo
  entregar), se avisa a todos los móviles suscritos de la cuenta.
- Sin conexión, el aviso queda en cola y sale tras la siguiente sincronización correcta.
- No avisan: editar, comprar, borrar ni importar una copia.

## Restricciones
Los dos comparten cuenta: la persona es el ajuste de cada dispositivo. Gratis, sin servicios nuevos.
La clave privada VAPID nunca va al código ni a Git.

## Enfoques
1. **Cola en la app + Edge Function con Web Push (elegido):** controla qué altas avisan.
2. Que cada móvil detecte los cambios: solo funciona con la app abierta.
3. Trigger en la base de datos: más complejo y avisaría en masa al restaurar una copia.

## Fuera de alcance
Avisos de otros módulos y preferencias por tipo de aviso.
