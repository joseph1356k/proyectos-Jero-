# Pike — landing

Landing de una sola página, en español, con el armador de pikes y el tablero
funcionando de verdad. Sin backend, sin base de datos, sin cuentas: todo el
estado vive en `useState`.

## Correr

```bash
npm install
npm run dev
```

Queda en `http://localhost:5183`. Para el build: `npm run build`.

## Cómo está armado

| Archivo | Qué hay |
|---|---|
| `src/App.jsx` | Toda la app: datos del motor, tablero, armador y las diez secciones |
| `src/index.css` | Tokens de color, tipografía y las cuatro utilidades propias |
| `index.html` | Fuentes de Google y metadatos |

`App.jsx` está dividido con separadores en siete bloques, en este orden:
datos del motor → utilidades → primitivas → tablero → armador → secciones → app.

## El demo

El armador (sección «El motor») es el mismo componente que produce el tablero.
Las cuatro decisiones cambian lo que se ve:

- **El formato** decide cuántos juegan (el duelo son dos), qué se mide
  (días de racha o puntos), si se puede caer, y si aparece el campo libre de
  «qué se cuenta».
- **La regla de victoria** se filtra según el formato y decide el orden de la
  tabla: *el que menos* la invierte de verdad, y el tablero lo dice.
- **Qué se pone** enciende la vaca —con su deslizador de monto y el total en
  vivo— y decide si hay penitencia.
- **La penitencia** queda firmada y viaja hasta el acta.

En el tablero: `Marcar el día` / `Sumar punto` modifica el marcador y reordena
las filas con animación; cada fila tiene objetar, tumbar y sumar; `Ver el acta`
abre el tiquete de cierre con el ganador, el que paga, la penitencia pendiente
y el reparto de la vaca.

El reparto depende del formato, no es una sola fórmula:

| Situación | Qué dice el acta |
|---|---|
| Formato con caídas y alguien cayó | Se reparte entre los que quedaron vivos |
| Formato de solo contar | Se la lleva el ganador |
| Nadie cayó | Cada quien recupera lo suyo |
| Cayó el grupo entero (cooperativo) | La vaca se devuelve completa |

## Decisiones de diseño

- **Tres voces tipográficas.** Space Grotesk para titulares, Inter para el
  cuerpo, e IBM Plex Mono (`.dato`) para todo lo que genera la app: marcadores,
  montos, días, registros, el acta. La voz del árbitro es monoespaciada; la del
  grupo, no.
- **Filas de alto fijo (62 px), posicionadas por `transform`.** Un marcador no
  cambia de alto al reordenarse, y la transición es una sola propiedad.
- **El acta es un tiquete**, con borde festoneado (`.acta-recorte`) y cabecera
  naranja. Es el artefacto físico de la apuesta.
- Paleta y radios salen tal cual de los tokens del brief.
- Movimiento sobrio: 200–360 ms, `cubic-bezier(.2,.8,.2,1)`, aparición de 12 px
  al hacer scroll. `prefers-reduced-motion` apaga todo.

## Verificado

- Sin desbordamiento horizontal a 380 px; el tablero completo entra.
- Consola limpia en el build actual.
- Contraste sobre el fondo oscuro por encima de 4.5:1 en todo el texto.
- Foco visible y navegación por teclado en el armador, el tablero, el FAQ y el
  acta (que además cierra con `Esc`).
- `npm run build` pasa.

## Lo que no hay, a propósito

Registro, login, pagos, rutas, notificaciones, perfiles y modo claro.
