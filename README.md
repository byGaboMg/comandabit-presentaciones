# Comandabit · Presentaciones

Presentaciones de ventas en HTML con equipos 3D (Three.js), sin precios.

- `comandabit/`: punto de venta para restaurantes con mesas.
- `comandabit-barra/`: punto de venta para barras y cafeterías con turnos.

Se navegan con las flechas ← → y con F se ponen en pantalla completa. Para abrir directo en una diapositiva, agrega `#diapositiva-N` al enlace.

## Editar

Los textos y las poses de cada diapositiva están en `generar.mjs`; los objetos 3D extra (mesa, impresora, tele, monitor, mostrador y tarjeta de lealtad) están en `motor-extra.js`. Después de editar, vuelve a generar:

```
node generar.mjs
```

`generar.mjs` usa la plantilla de la habilidad `presentacion-3d` (`~/.claude/skills/presentacion-3d/assets/plantilla.html`).

Para verlas en local, ábrelas con un servidor (`python -m http.server`), no con doble clic.
