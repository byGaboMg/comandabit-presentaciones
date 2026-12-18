// Genera las presentaciones de venta de Comandabit (restaurante y barra café)
// a partir de la plantilla 3D de la skill "presentacion-3d" + motor-extra.js
// (mesa con NFC, mostrador, tele, monitor de cocina, impresora, tarjeta y flujos).
// Estructura: primero el flujo de la app (como el video promocional) y luego todo lo que incluye.
// Uso: node generar.mjs   (escribe comandabit/index.html y comandabit-barra/index.html)
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PLANTILLA = readFileSync(join(homedir(), '.claude/skills/presentacion-3d/assets/plantilla.html'), 'utf8');
const MOTOR_EXTRA = readFileSync(join(AQUI, 'motor-extra.js'), 'utf8');

// ---------------------------------------------------------------- piezas comunes
const intro = (sub) => `
  <section class="slide intro" aria-label="Inicio">
    <div class="lockup"><img class="logo" src="img/logo.svg" alt="Comandabit"><span class="wordmark">Comandabit</span></div>
    <p class="eyebrow">${sub}</p>
    <p class="hint">Presiona → para comenzar</p>
  </section>`;

const slide = (label, body, style = '') => `
  <section class="slide" aria-label="${label}">
    <div class="col"${style ? ` style="${style}"` : ''}>${body}
    </div>
  </section>`;

const points = (items) => `<ul class="points">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const steps = (items) => `<ol class="steps">${items.map(([b, s]) => `<li><div><b>${b}</b><span>${s}</span></div></li>`).join('')}</ol>`;
const chips = (items) => `<div class="chips">${items.map((c) => `<span class="chip"><i style="background:var(--accent-glow)"></i>${c}</span>`).join('')}</div>`;
const ruta = (items) => `<ol class="ruta">${items.map(([b, s]) => `<li><div><b>${b}</b> <span>${s}</span></div></li>`).join('')}</ol>`;
// Paso n de total del flujo, con barra de avance
const paso = (n, total, quien) => `<div class="paso"><span>Paso ${n} de ${total} · ${quien}</span><i>${Array.from({ length: total }, (_, k) => `<b${k < n ? ' class="on"' : ''}></b>`).join('')}</i></div>`;
const seccion = (txt) => `<span class="tag">${txt}</span>`;

const CSS_EXTRA = `
.lockup { display: flex; align-items: center; gap: 2.2cqw; }
.intro .lockup .logo { height: 17cqh; }
.wordmark { font: 800 7.4cqw/1 var(--f-display); font-stretch: 112%; letter-spacing: -.03em; color: var(--ink);
  opacity: 0; transform: translateX(-1.5cqw); transition: opacity 1.1s ease .35s, transform 1.4s cubic-bezier(.2,.7,.2,1) .35s; }
.slide.intro.active .wordmark { opacity: 1; transform: none; }
.tag { display: inline-flex; align-items: center; gap: .6cqw; width: fit-content; font: 600 1.05cqw/1 var(--f-mono); letter-spacing: .12em;
  text-transform: uppercase; color: var(--accent-soft); padding: .9cqh 1cqw; border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--accent-soft) 40%, transparent); background: color-mix(in srgb, var(--accent) 22%, transparent); }
.tag::before { content: ""; width: .6cqw; height: .6cqw; border-radius: 50%; background: var(--accent-soft); box-shadow: 0 0 .8cqw var(--accent-soft); }
.quote { font: 600 2.1cqw/1.3 var(--f-display); font-stretch: 105%; margin: 0; padding-left: 1.4cqw; border-left: .3cqw solid var(--accent-glow); color: var(--ink); }
.trio { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1cqw; }
.trio div { padding: 1.8cqh 1cqw; border-radius: 1cqw; border: 1px solid var(--line); background: rgba(255,255,255,.035); }
.trio b { display: block; font: 800 2.6cqw/1 var(--f-display); font-stretch: 112%; color: var(--accent-soft); margin-bottom: .8cqh; }
.trio span { font-size: 1.2cqw; line-height: 1.35; color: var(--ink-soft); }
.cta { display: inline-flex; align-items: center; gap: .8cqw; width: fit-content; font: 700 1.45cqw/1 var(--f-body); color: var(--stage);
  background: var(--accent-soft); padding: 1.6cqh 1.6cqw; border-radius: 999px; text-decoration: none; pointer-events: auto; }
.cta:hover { filter: brightness(1.08); }
.paso { display: grid; gap: 1cqh; }
.paso span { font: 600 1.2cqw/1.2 var(--f-mono); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-soft); }
.paso i { display: flex; gap: .4cqw; }
.paso i b { width: 2.4cqw; height: .45cqh; min-height: 3px; border-radius: 9px; background: rgba(255,255,255,.16); }
.paso i b.on { background: var(--accent-soft); box-shadow: 0 0 .8cqw color-mix(in srgb, var(--accent-soft) 60%, transparent); }
.ruta { list-style: none; margin: 0; padding: 0; display: grid; gap: 1cqh; counter-reset: r; }
.ruta li { counter-increment: r; display: grid; grid-template-columns: 2.8cqw 1fr; align-items: center; gap: 1cqw; font-size: 1.4cqw; line-height: 1.3;
  padding: 1.1cqh 1cqw; border-radius: .9cqw; border: 1px solid var(--line); background: rgba(255,255,255,.035);
  opacity: 0; transform: translateX(-1.2cqw); transition: opacity .5s ease, transform .6s cubic-bezier(.2,.7,.2,1); }
.slide.active .ruta li { opacity: 1; transform: none; }
${[1, 2, 3, 4, 5, 6].map((k) => `.slide.active .ruta li:nth-child(${k}) { transition-delay: ${(0.25 + k * 0.14).toFixed(2)}s; }`).join('\n')}
.ruta li::before { content: counter(r); width: 2.5cqw; height: 2.5cqw; border-radius: 50%; display: grid; place-items: center;
  font: 800 1.25cqw/1 var(--f-display); color: var(--stage); background: var(--accent-soft); }
.ruta b { font-weight: 600; }
.ruta span { color: var(--ink-soft); }
`;

// Poses reutilizables
const P = (p, r, s, t) => `P([${p}], [${r}], ${s}${t ? `, '${t}'` : ''})`;
const sc = (o) => '{ ' + Object.entries(o).map(([k, v]) => `${k}: ${v}`).join(', ') + ' }';
const NADA = { laptop: 'null', a: 'null', b: 'null' };

// ---------------------------------------------------------------- 1. Restaurante
const R_TOTAL = 5;
const RESTAURANTE = {
  carpeta: 'comandabit',
  titulo: 'Comandabit · Punto de venta para restaurantes',
  busqueda: 'Presentación de ventas de Comandabit, un sistema de punto de venta a la medida para restaurantes con mesas. Primero explica el flujo (el cliente acerca su celular a la etiqueta NFC de la mesa, ve su cuenta, el mesero pide desde su celular, se cobra y el dueño administra desde la laptop) y luego todas las funciones. Mesa, teléfonos y laptop en 3D sobre fondo grafito y cobre.',
  tokens: {
    '--stage': '#12100E', '--stage-2': '#221E1A', '--ink': '#F4F1EC', '--ink-soft': '#BDB3A7',
    '--accent': '#6E4C2C', '--accent-glow': '#A3784C', '--accent-soft': '#E2B27F',
    '--line': 'rgba(244, 241, 236, .13)', '--device-body': '#2b2825', '--light-rim': '#c99a6a', '--light-fill': '#f1d9bd',
  },
  slides: [
    intro('Punto de venta para restaurantes'),
    slide('Portada', `
      ${seccion('¿Tu restaurante sigue con comandas en papel?')}
      <h1>Tu restaurante, <em>del celular a la caja.</em></h1>
      <p class="lead">Mesas, pedidos, cuentas y cobro en un solo sistema hecho a la medida de tu negocio. Te mostramos cómo funciona.</p>`, 'padding-top:5cqh'),
    slide('Así funciona', `
      <p class="eyebrow">Así funciona, en un minuto</p>
      <h2>De la mesa a la caja, <em>sin papel.</em></h2>
      ${ruta([
        ['El cliente acerca su celular', 'a la etiqueta de su mesa.'],
        ['Ve su cuenta al instante,', 'por persona o toda la mesa.'],
        ['El mesero toma el pedido', 'desde su propio celular.'],
        ['Todo se actualiza en vivo', 'y se cobra como prefiera la mesa.'],
        ['Tú lo controlas', 'desde la laptop.'],
      ])}`),
    slide('Paso 1 · La etiqueta', `
      ${paso(1, R_TOTAL, 'El cliente')}
      <h2>Acerca el celular… <em>y listo.</em></h2>
      ${points([
        'Cada mesa tiene <b>su etiqueta NFC y su código QR.</b>',
        'Tu cliente <b>sólo acerca su celular</b> y se abre su cuenta.',
        '<b>Sin descargar nada,</b> sin registrarse y sin esperar al mesero.',
      ])}`),
    slide('Paso 2 · Su cuenta', `
      ${paso(2, R_TOTAL, 'El cliente')}
      <h2>Su cuenta, <em>al instante.</em></h2>
      ${points([
        '<b>¿Cuentas separadas?</b> Cada quien ve lo suyo…',
        '…o <b>toda la mesa junta,</b> con un toque.',
        'Se <b>actualiza sola</b> cada vez que llega algo a la mesa.',
      ])}`),
    slide('Paso 3 · El mesero', `
      ${paso(3, R_TOTAL, 'Tu mesero')}
      <h2>Tu mesero pide <em>desde su celular.</em></h2>
      ${points([
        'Ve <b>qué mesas están libres</b> y cuáles ocupadas.',
        'Toma el pedido <b>por persona,</b> con notas y extras.',
        'Sin ir y venir a la caja: <b>la comanda no se pierde.</b>',
      ])}`),
    slide('Paso 4 · En vivo y cobro', `
      ${paso(4, R_TOTAL, 'Todo el equipo')}
      <h2>Todo en vivo, <em>cobro en segundos.</em></h2>
      ${points([
        'Lo que pide un mesero <b>lo ven todos al instante:</b> caja, salón y cliente.',
        'Cobra <b>por persona o todo junto.</b>',
        '<b>Efectivo, tarjeta o mixto,</b> con el cambio calculado.',
      ])}`),
    slide('Paso 5 · Tú', `
      ${paso(5, R_TOTAL, 'Tú, el dueño')}
      <h2>Y tú, todo <em>desde la laptop.</em></h2>
      ${points([
        '<b>Grabas la etiqueta</b> de cada mesa en un minuto.',
        'Revisas <b>tus ventas</b> del día, la semana o el mes.',
        'Das de alta a <b>tu personal</b> y cambias tu menú cuando quieras.',
      ])}`),
    slide('Lo que ganas', `
      ${seccion('Todo lo que incluye')}
      <h2>Menos papel. <em>Más mesas atendidas.</em></h2>
      ${points([
        '<b>Comandas que no se pierden:</b> cada pedido llega claro, con sus notas.',
        '<b>Cuentas sin errores:</b> el total lo calcula el sistema.',
        '<b>Clientes que pagan más rápido</b> porque ya vieron su cuenta.',
        '<b>Sabes cuánto vendiste</b> y qué platillo te deja más.',
      ])}`),
    slide('A tu medida', `
      <p class="eyebrow">La diferencia Comandabit</p>
      <h2>Ningún Comandabit <em>es igual a otro.</em></h2>
      <p class="lead">No te vendemos una plantilla: lo configuramos con tu logotipo, tus colores, tu menú y tu forma de trabajar.</p>
      ${chips(['Tu logotipo', 'Tus colores', 'Tu menú', 'Tus mesas', 'Tus permisos', 'Modo claro u oscuro'])}`),
    slide('Reportes', `
      <p class="eyebrow">Decisiones con datos</p>
      <h2>Decide con <em>números reales.</em></h2>
      ${points([
        '<b>Ventas por día, semana y mes,</b> y por forma de pago.',
        '<b>Lo más vendido y las horas pico,</b> para planear compras y turnos.',
        '<b>Desempeño de tu personal</b> y exportación a Excel con un clic.',
      ])}`),
    slide('Control', `
      <p class="eyebrow">Tú tienes el control</p>
      <h2>Cambia tu menú <em>en un minuto.</em></h2>
      ${points([
        '<b>Platillos, precios y categorías</b> los editas tú, sin llamar a nadie.',
        '<b>Permisos por persona:</b> el mesero ve lo suyo, el administrador ve todo.',
        '<b>Historial completo</b> de cuentas para revisar o reimprimir.',
      ])}`),
    slide('Por qué Comandabit', `
      <p class="eyebrow">Por qué Comandabit</p>
      <h2>Pensado para <em>crecer contigo.</em></h2>
      <div class="trio">
        <div><b>0</b><span>programas que instalar: funciona en la computadora, tablet y celulares que ya tienes.</span></div>
        <div><b>100%</b><span>a tu medida: tu marca, tu menú, tus reglas.</span></div>
        <div><b>Tuyos</b><span>tus datos de ventas, menú y clientes siempre te pertenecen.</span></div>
      </div>
      <p class="quote">Respaldos, actualizaciones y soporte incluidos. Tú te ocupas de tus clientes; nosotros, del sistema.</p>`),
    slide('Crece', `
      <p class="eyebrow">Servicios adicionales · con costo aparte</p>
      <h2>Extras <em>opcionales,</em> cuando quieras ir por más.</h2>
      ${points([
        '<b>Tarjeta de lealtad digital:</b> sellos en el celular de tus clientes y una recompensa que los hace volver.',
        '<b>Menú animado</b> en las pantallas de tu local.',
        '<b>Pedidos en línea, varias sucursales y dominio propio</b> cuando tu negocio lo pida.',
      ])}
      <p class="quote"><b>No vienen incluidos en el plan.</b> Cada uno se cotiza por separado y solo si lo quieres.</p>`),
    slide('Cómo empezamos', `
      <p class="eyebrow">Cómo empezamos</p>
      <h2>De la plática a operar <em>en días.</em></h2>
      ${steps([
        ['Conocemos tu restaurante', 'Tu menú, tus mesas y cómo trabaja tu equipo.'],
        ['Lo hacemos tuyo', 'Tu marca, tu menú, tu personal y las etiquetas de tus mesas.'],
        ['Arrancas acompañado', 'Capacitamos a tu equipo y te acompañamos los primeros días.'],
      ])}`),
    slide('Cierre', `
      <h1>Hagamos <em>el tuyo.</em></h1>
      <p class="lead">Pruébalo hoy con datos de demostración y platiquemos cómo se vería con tu marca.</p>
      <a class="cta" href="https://comandabit-demo.comandabit.workers.dev" target="_blank" rel="noopener">Ver la demostración →</a>
      <p class="credits"><b>Luis Gabriel Manzano Guadarrama</b><br>Comandabit · Sistemas de punto de venta</p>`, 'padding-top:6cqh'),
  ],
  scenes: [
    /* intro */ sc(NADA),
    /* portada */ sc({ laptop: P([2.0, -0.95, -0.6], [0.32, -0.42, 0], 1.62, 'web_inicio'), a: P([3.15, -0.35, 1.0], [0.06, -0.38, 0.05], 1.4, 'movil_mesas'), b: 'null' }),
    /* así funciona: maqueta mesa → celular → laptop con flujo */
    sc({ mesa: P([1.35, -1.38, 0.4], [0.62, -0.3, 0], 0.62), a: P([2.15, -0.05, 0.9], [0.05, -0.3, 0.04], 0.95, 'movil_cuenta_cliente'), laptop: P([3.25, -0.75, -1.0], [0.3, -0.55, 0], 0.95, 'web_mesas'), b: 'null',
      pulse: "'mesa'", flow: '[[1.6, -1.45, 0.9], [1.9, -1.15, 0.9], [2.15, -0.35, 0.2], [2.35, 0.55, 0.1], [2.85, 0.35, -0.4], [3.15, -0.2, -0.9]]' }),
    /* paso 1: el celular toca la etiqueta */
    sc({ mesa: P([2.0, -1.0, -0.4], [0.72, -0.3, 0], 0.82), a: P([2.85, 0.4, 1.0], [0.04, -0.4, 0.05], 0.98, 'bloqueo'), laptop: 'null', b: 'null',
      act: "{ dev: 'a', on: 'mesa', idle: 'bloqueo', done: 'movil_cuenta_cliente', lift: 0.12, period: 6.5 }" }),
    /* paso 2: dos celulares sobre la mesa */
    sc({ mesa: P([2.15, -1.75, -0.9], [0.72, -0.3, 0], 0.95), a: P([1.45, 0.0, 0.7], [0.04, -0.18, 0.04], 1.5, 'movil_cuenta_cliente'), b: P([3.2, 0.12, -0.2], [0.04, -0.45, -0.03], 1.5, 'movil_cuenta_cliente_junta'), laptop: 'null', pulse: "'mesa'" }),
    /* paso 3: mesero */
    sc({ laptop: 'null', a: P([1.35, -0.06, 0.6], [0.04, -0.2, 0.04], 1.85, 'movil_mesas'), b: P([3.2, 0.04, -0.35], [0.04, -0.45, -0.03], 1.85, 'movil_pedido') }),
    /* paso 4: en vivo → laptop + cobro */
    sc({ laptop: P([2.5, -0.85, -1.5], [0.28, -0.45, 0], 1.34, 'web_mesas'), a: P([0.95, -0.25, 1.0], [0.05, -0.15, 0.04], 1.6, 'movil_activas'), b: 'null',
      cycle: "{ every: 3.2, a: ['movil_activas', 'movil_cobro'] }", flow: '[[1.25, 0.9, 1.0], [1.9, 1.35, 0.2], [2.6, 0.9, -1.2]]' }),
    /* paso 5: laptop graba la etiqueta y ve ventas */
    sc({ laptop: P([2.4, -0.6, -1.1], [0.28, -0.4, 0], 1.4, 'web_mesa-qr'), mesa: P([1.2, -1.75, 1.1], [0.75, -0.25, 0], 0.62), a: 'null', b: 'null', pulse: "'mesa'",
      cycle: "{ every: 3.4, laptop: ['web_mesa-qr', 'web_estadisticas', 'web_personal'] }", flow: '[[2.0, 0.15, -0.6], [1.55, -0.6, 0.6], [1.45, -1.5, 1.4]]' }),
    /* lo que ganas */
    sc({ laptop: P([2.0, -0.95, -0.6], [0.32, -0.42, 0], 1.62, 'web_inicio'), a: P([3.15, -0.35, 1.0], [0.06, -0.38, 0.05], 1.4, 'movil_cuenta_cliente'), b: 'null' }),
    /* a tu medida: claro ↔ oscuro */
    sc({ laptop: P([2.5, -0.85, -1.5], [0.28, -0.45, 0], 1.34, 'web_estadisticas'), a: P([0.95, -0.25, 1.0], [0.05, -0.15, 0.04], 1.6, 'movil_mesas'), b: 'null',
      cycle: "{ every: 3.6, a: ['movil_mesas', 'movil_mesas_oscuro'], laptop: ['web_estadisticas', 'web_estadisticas-oscuro'] }" }),
    /* reportes */ sc({ laptop: P([2.0, -1.1, 0.1], [0.3, -0.3, 0], 1.58, 'web_estadisticas'), a: 'null', b: 'null' }),
    /* control */ sc({ laptop: P([2.5, -0.85, -1.5], [0.28, -0.45, 0], 1.34, 'web_menu'), a: P([0.95, -0.25, 1.0], [0.05, -0.15, 0.04], 1.6, 'movil_inicio'), b: 'null', cycle: "{ every: 3.4, laptop: ['web_menu', 'web_historial'] }" }),
    /* por qué */ sc({ laptop: P([2.45, -1.1, -0.2], [0.3, -0.36, 0], 1.5, 'web_estadisticas-oscuro'), a: 'null', b: 'null' }),
    /* crece: tarjeta de lealtad 3D */
    sc({ tarjeta: P([1.95, 0.55, 0.3], [0.12, -0.36, 0.06], 1.05), a: P([3.25, -0.5, 1.0], [0.05, -0.45, -0.04], 1.15, 'movil_cuenta_cliente'), laptop: 'null', b: 'null', sellos: 'true' }),
    /* cómo empezamos */ sc({ laptop: P([2.0, -0.95, -0.6], [0.32, -0.42, 0], 1.62, 'web_personal'), a: P([3.15, -0.35, 1.0], [0.06, -0.38, 0.05], 1.4, 'movil_login'), b: 'null' }),
    /* cierre: la mesa otra vez */
    sc({ mesa: P([2.0, -1.0, -0.4], [0.72, -0.3, 0], 0.82), a: P([2.85, 0.4, 1.0], [0.04, -0.4, 0.05], 0.98, 'bloqueo'), laptop: 'null', b: 'null',
      act: "{ dev: 'a', on: 'mesa', idle: 'bloqueo', done: 'movil_cuenta_cliente_junta', lift: 0.12, period: 6.5 }" }),
  ],
};

// ---------------------------------------------------------------- 2. Barra café
const B_TOTAL = 6;
const BARRA = {
  carpeta: 'comandabit-barra',
  titulo: 'Comandabit Barra café · Punto de venta para barras y cafeterías',
  busqueda: 'Presentación de ventas de Comandabit Barra café, un punto de venta a la medida para barras y cafeterías. Primero explica el flujo (cobro en caja, ticket con turno y QR, pantalla de cocina, tele que llama el turno, el cliente escanea su ticket y el dueño ve el corte en la laptop) y luego todas las funciones. Impresora, tele, monitor, mostrador, teléfonos y laptop en 3D.',
  tokens: {
    '--stage': '#0F1211', '--stage-2': '#1C211E', '--ink': '#F2F1EC', '--ink-soft': '#B3B8B0',
    '--accent': '#244A39', '--accent-glow': '#3F8F6B', '--accent-soft': '#E2B27F',
    '--line': 'rgba(242, 241, 236, .13)', '--device-body': '#272a27', '--light-rim': '#5fbf8c', '--light-fill': '#f1d9bd',
  },
  slides: [
    intro('Barra café · Punto de venta con turnos'),
    slide('Portada', `
      ${seccion('¿Filas en tu cafetería?')}
      <h1>Pide, paga y <em>a recoger.</em></h1>
      <p class="lead">Caja, ticket, cocina y pantalla de llamado conectadas en tiempo real. Te mostramos cómo funciona.</p>`, 'padding-top:5cqh'),
    slide('Así funciona', `
      <p class="eyebrow">Así funciona, en un minuto</p>
      <h2>Del pedido a la entrega, <em>sin filas.</em></h2>
      ${ruta([
        ['En caja tocas y cobras', 'en segundos.'],
        ['Sale el ticket', 'con su turno y un QR.'],
        ['Cocina recibe el pedido', 'sola, en su pantalla.'],
        ['La tele llama el turno', 'en grande y con sonido.'],
        ['El cliente sigue su pedido', 'desde su celular.'],
        ['Tú ves el corte', 'desde la laptop.'],
      ])}`),
    slide('Paso 1 · Caja', `
      ${paso(1, B_TOTAL, 'La caja')}
      <h2>Tocas, cobras <em>y listo.</em></h2>
      ${points([
        '<b>Menú en botones</b> con categorías, búsqueda y extras con costo.',
        '<b>Notas por producto</b> como "sin crema" o "deslactosada".',
        '<b>Efectivo, tarjeta o mixto,</b> con el cambio calculado al instante.',
      ])}`),
    slide('Paso 2 · Ticket', `
      ${paso(2, B_TOTAL, 'El ticket')}
      <h2>Cada pedido, <em>su turno.</em></h2>
      ${points([
        'El ticket sale con el <b>número de turno en grande</b> y el nombre del cliente.',
        'Trae un <b>código QR</b> para seguir el pedido desde el celular.',
        'Los turnos <b>se reinician solos</b> cada día.',
      ])}`),
    slide('Paso 3 · Cocina', `
      ${paso(3, B_TOTAL, 'La cocina')}
      <h2>El pedido <em>llega solo.</em></h2>
      ${points([
        'Aparece en el monitor de cocina <b>con aviso sonoro.</b>',
        '<b>Un toque:</b> se prepara. <b>Otro:</b> está listo.',
        '<b>Extras, notas y tiempo</b> de cada pedido a la vista.',
      ])}`),
    slide('Paso 4 · Pantalla de llamado', `
      ${paso(4, B_TOTAL, 'La pantalla')}
      <h2>Tu tele <em>llama a tus clientes.</em></h2>
      ${points([
        'Muestra los turnos <b>en preparación</b> y los <b>listos para recoger.</b>',
        '<b>Anuncia en grande y con sonido</b> cada turno listo.',
        'Nadie pregunta "¿ya está el mío?": <b>nadie se amontona.</b>',
      ])}`),
    slide('Paso 5 · El cliente', `
      ${paso(5, B_TOTAL, 'Tu cliente')}
      <h2>Su pedido, <em>en su celular.</em></h2>
      ${points([
        'Escanea el QR de su ticket y ve <b>cómo avanza su pedido.</b>',
        '<b>Sin descargar nada</b> ni registrarse.',
        'Espera tranquilo, <b>lejos de la barra.</b>',
      ])}`),
    slide('Paso 6 · Tú', `
      ${paso(6, B_TOTAL, 'Tú, el dueño')}
      <h2>Y tú, todo <em>desde la laptop.</em></h2>
      ${points([
        '<b>Corte de caja</b> por forma de pago y por cajero.',
        '<b>Tus ventas y horas pico,</b> al día.',
        'Administras <b>menú y personal</b> cuando quieras.',
      ])}`),
    slide('Lo que ganas', `
      ${seccion('Todo lo que incluye')}
      <h2>Filas que avanzan, <em>clientes que vuelven.</em></h2>
      ${points([
        '<b>Atiendes a más gente</b> en la hora pico.',
        '<b>Menos errores</b> entre caja y cocina.',
        '<b>Una barra moderna y ordenada</b> desde el primer día.',
        '<b>Cortes que cuadran</b> sin hacer cuentas a mano.',
      ])}`),
    slide('A tu medida', `
      <p class="eyebrow">La diferencia Comandabit</p>
      <h2>Ninguna barra <em>es igual a otra.</em></h2>
      <p class="lead">Tu logotipo, tus colores, tu menú, tus pantallas y tus reglas. Configuramos el sistema para tu operación, no al revés.</p>
      ${chips(['Cafeterías escolares', 'Cafeterías de oficina', 'Barras de café', 'Comida rápida', 'Snacks', 'Food trucks'])}`),
    slide('Reportes', `
      <p class="eyebrow">Decisiones con datos</p>
      <h2>Tu negocio, <em>en números claros.</em></h2>
      ${points([
        '<b>Corte de caja diario</b> por forma de pago y por cajero, con arqueo.',
        '<b>Lo más vendido y las horas pico</b> para preparar lo justo.',
        '<b>Historial completo</b> de pedidos para buscar o reimprimir.',
      ])}`),
    slide('Por qué Comandabit', `
      <p class="eyebrow">Por qué Comandabit</p>
      <h2>Pensado para <em>crecer contigo.</em></h2>
      <div class="trio">
        <div><b>0</b><span>programas que instalar: funciona en la computadora, tablet y televisión que ya tienes.</span></div>
        <div><b>100%</b><span>a tu medida: tu marca, tu menú, tus pantallas.</span></div>
        <div><b>Tuyos</b><span>tus datos de ventas, menú y clientes siempre te pertenecen.</span></div>
      </div>
      <p class="quote">Respaldos, actualizaciones y soporte incluidos. Tú atiendes la barra; nosotros, el sistema.</p>`),
    slide('Crece', `
      <p class="eyebrow">Servicios adicionales · con costo aparte</p>
      <h2>Extras <em>opcionales,</em> cuando quieras ir por más.</h2>
      ${points([
        '<b>Tarjeta de lealtad digital:</b> sellos en el celular y un café por la casa para que vuelvan.',
        '<b>Menú animado</b> en las pantallas de tu barra.',
        '<b>Inventario, pedidos en línea y dominio propio</b> cuando lo necesites.',
      ])}
      <p class="quote"><b>No vienen incluidos en el plan.</b> Cada uno se cotiza por separado y solo si lo quieres.</p>`),
    slide('Cómo empezamos', `
      <p class="eyebrow">Cómo empezamos</p>
      <h2>De la plática a vender <em>en días.</em></h2>
      ${steps([
        ['Conocemos tu barra', 'Tu menú, tus pantallas y cómo atiende tu equipo.'],
        ['La hacemos tuya', 'Tu marca, tu menú, tu personal y tus pantallas.'],
        ['Arrancas acompañado', 'Capacitamos a caja y cocina y te acompañamos los primeros días.'],
      ])}`),
    slide('Cierre', `
      <h1>Hagamos <em>la tuya.</em></h1>
      <p class="lead">Pruébala hoy con datos de demostración y platiquemos cómo se vería con tu marca.</p>
      <a class="cta" href="https://comandabit-barra.comandabit.workers.dev" target="_blank" rel="noopener">Ver la demostración →</a>
      <p class="credits"><b>Luis Gabriel Manzano Guadarrama</b><br>Comandabit · Sistemas de punto de venta</p>`, 'padding-top:6cqh'),
  ],
  scenes: [
    /* intro */ sc(NADA),
    /* portada */ sc({ laptop: P([2.0, -0.95, -0.6], [0.32, -0.42, 0], 1.62, 'web_caja_menu'), a: P([3.15, -0.35, 1.0], [0.06, -0.38, 0.05], 1.4, 'movil_estado'), b: 'null' }),
    /* así funciona: caja → impresora → tele, con flujo */
    sc({ laptop: P([1.3, -0.95, 0.6], [0.3, -0.25, 0], 0.72, 'web_caja_menu'), impresora: P([2.25, -1.45, 0.9], [0.3, -0.45, 0], 0.62), tele: P([2.95, 0.75, -1.2], [0.02, -0.32, 0], 0.62, 'web_tele_listos'), a: P([3.55, -0.9, 0.6], [0.05, -0.45, 0.04], 0.75, 'movil_estado'), b: 'null',
      flow: '[[1.35, -0.4, 0.7], [1.85, -0.75, 1.0], [2.25, -0.65, 1.1], [2.55, 0.15, 0.0], [2.95, 0.5, -1.0], [3.4, 0.1, 0.0], [3.5, -0.45, 0.6]]' }),
    /* paso 1: caja */
    sc({ laptop: P([2.1, -1.05, 0.0], [0.3, -0.34, 0], 1.58, 'web_caja_menu'), a: 'null', b: 'null', cycle: "{ every: 2.6, laptop: ['web_caja_menu', 'web_caja_carrito', 'web_caja_cobro'] }" }),
    /* paso 2: impresora imprime el ticket */
    sc({ impresora: P([2.2, -1.6, 0.6], [0.32, -0.42, 0], 1.0), laptop: P([3.0, -0.35, -2.6], [0.28, -0.6, 0], 1.0, 'web_caja_turno'), a: 'null', b: 'null', print: 'true' }),
    /* paso 3: monitor de cocina */
    sc({ monitor: P([2.2, 0.15, 0.0], [0.05, -0.32, 0], 1.08, 'web_cocina_nuevo'), a: 'null', b: 'null', laptop: 'null', cycle: "{ every: 2.8, monitor: ['web_cocina_nuevo', 'web_cocina_prep', 'web_cocina_listo'] }" }),
    /* paso 4: la tele anuncia */
    sc({ tele: P([2.2, 0.15, -0.2], [0.03, -0.3, 0], 0.98, 'web_tele_listos'), a: 'null', b: 'null', laptop: 'null', anuncio: 'true', cycle: "{ every: 3.0, tele: ['web_tele_prep', 'web_tele_anuncio', 'web_tele_listos'] }" }),
    /* paso 5: el cliente escanea el QR del ticket */
    sc({ mostrador: P([1.95, -1.0, -0.5], [0.7, -0.3, 0], 0.85), a: P([2.95, 0.45, 1.0], [0.04, -0.42, 0.05], 1.05, 'escaner'), laptop: 'null', b: 'null',
      act: "{ dev: 'a', on: 'mostrador', idle: 'escaner', done: 'movil_estado', lift: 0.95, period: 6.5 }" }),
    /* paso 6: laptop */
    sc({ laptop: P([2.0, -1.1, 0.1], [0.3, -0.3, 0], 1.58, 'web_lap_corte'), a: 'null', b: 'null', cycle: "{ every: 3.2, laptop: ['web_lap_corte', 'web_lap_estadisticas', 'web_lap_menu'] }" }),
    /* lo que ganas */
    sc({ tele: P([2.6, 0.65, -1.6], [0.03, -0.38, 0], 0.8, 'web_tele_listos'), a: P([1.55, -0.25, 1.0], [0.05, -0.2, 0.04], 1.45, 'movil_estado'), impresora: P([3.1, -1.6, 0.9], [0.32, -0.5, 0], 0.7), laptop: 'null', b: 'null' }),
    /* a tu medida */
    sc({ laptop: P([2.5, -0.85, -1.5], [0.28, -0.45, 0], 1.34, 'web_lap_panel'), a: P([0.95, -0.25, 1.0], [0.05, -0.15, 0.04], 1.6, 'movil_ticket'), b: 'null',
      cycle: "{ every: 3.4, laptop: ['web_lap_panel', 'web_lap_menu', 'web_lap_personal'] }" }),
    /* reportes */ sc({ laptop: P([2.0, -1.1, 0.1], [0.3, -0.3, 0], 1.58, 'web_lap_estadisticas'), a: 'null', b: 'null' }),
    /* por qué */ sc({ tele: P([2.45, 0.1, -0.6], [0.03, -0.34, 0], 0.92, 'web_tele_listos'), a: 'null', b: 'null', laptop: 'null' }),
    /* crece: tarjeta de lealtad */
    sc({ tarjeta: P([1.95, 0.55, 0.3], [0.12, -0.36, 0.06], 1.05), a: P([3.25, -0.5, 1.0], [0.05, -0.45, -0.04], 1.15, 'movil_estado'), laptop: 'null', b: 'null', sellos: 'true' }),
    /* cómo empezamos */ sc({ laptop: P([2.0, -0.95, -0.6], [0.32, -0.42, 0], 1.62, 'web_lap_personal'), a: P([3.15, -0.35, 1.0], [0.06, -0.38, 0.05], 1.4, 'movil_ticket'), b: 'null' }),
    /* cierre: tele anunciando + impresora */
    sc({ tele: P([2.35, 0.55, -1.0], [0.03, -0.32, 0], 0.85, 'web_tele_anuncio'), impresora: P([2.0, -1.7, 1.0], [0.32, -0.4, 0], 0.85), a: P([3.45, -0.6, 0.6], [0.05, -0.5, 0.04], 1.1, 'movil_estado'), laptop: 'null', b: 'null', anuncio: 'true', print: 'true' }),
  ],
};

// ---------------------------------------------------------------- celular vertical
// Se agrega después de convertir cqw/cqh, así que aquí cqw/cqh son las del celular.
const VERTICAL = '(max-aspect-ratio: 4/5)';
const CSS_VERTICAL = `
/* --- celular vertical: equipos arriba, texto abajo --- */
@media ${VERTICAL} {
  body { place-items: stretch; }
  #stage { width: 100vw; height: 100dvh; aspect-ratio: auto; max-width: none; --u: 2.25cqw; --v: .8cqh;
    background:
      radial-gradient(90% 40% at 55% 22%, color-mix(in srgb, var(--accent-glow) 32%, transparent), transparent 70%),
      linear-gradient(170deg, var(--stage-2), var(--stage) 60%); }
  #stage::after { background-size: 12cqw 12cqw; mask-image: linear-gradient(to bottom, rgba(0,0,0,.8), transparent 42%); }
  canvas#gl { height: 43%; bottom: auto; }
  .slide { padding: 43cqh 6cqw 13cqh; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none;
    transform: translateY(2cqh); }
  .slide::-webkit-scrollbar { display: none; }
  .slide.active { transform: none; }
  .slide.intro { padding: 0 6cqw; overflow: hidden; }
  .intro .lockup { flex-direction: column; gap: 3cqh; }
  .intro .lockup .logo { height: 13cqh; }
  .wordmark { font-size: 15cqw; }
  .intro .eyebrow { font-size: 3.6cqw; letter-spacing: .2em; line-height: 1.5; }
  .intro .hint { font-size: 0; bottom: 14cqh; }
  .intro .hint::after { content: "Desliza o toca › para comenzar"; font-size: 3.2cqw; }
  .trio span, .credits, .chip, .big-number p, .ruta li { font-size: 3.4cqw; }
  .col { width: 100%; gap: 2cqh; }
  .lead { max-width: none; }
  .hud { padding: 3cqh 5cqw calc(2.2cqh + env(safe-area-inset-bottom)); gap: 3cqw;
    background: linear-gradient(to top, var(--stage) 55%, transparent); }
  .dots { visibility: hidden; }
  .counter { font-size: 3.4cqw; }
  .navbtn { width: 11cqw; height: 11cqw; }
  .top-right { top: 1.6cqh; right: 4cqw; }
  .fallback { right: 50%; transform: translateX(50%); top: 3cqh; height: 37cqh; border-width: 1.5cqw; }
}
/* teléfonos más chaparros (p. ej. 375×667): menos espacio a los equipos, más al texto */
@media ${VERTICAL} and (min-aspect-ratio: 1/2) {
  canvas#gl { height: 37%; }
  .slide { padding-top: 37cqh; }
  .fallback { height: 32cqh; }
}`;

// ---------------------------------------------------------------- ensamblado
function construir(p) {
  if (p.slides.length !== p.scenes.length) throw new Error(`${p.carpeta}: ${p.slides.length} diapositivas y ${p.scenes.length} escenas`);
  let h = PLANTILLA;
  const cambiar = (a, b) => { if (!h.includes(a)) throw new Error('No encontré en la plantilla: ' + a.slice(0, 60)); h = h.replace(a, b); };

  cambiar('<title>Presentación de ejemplo</title>', `<title>${p.titulo}</title>\n<meta name="claude:search" content="${p.busqueda}">`);
  cambiar(', viewport-fit=cover', '');
  for (const [k, v] of Object.entries(p.tokens)) {
    const re = new RegExp(`(\\n\\s*${k.replace(/-/g, '\\-')}:\\s*)[^;]+;`);
    if (!re.test(h)) throw new Error('Token no encontrado: ' + k);
    h = h.replace(re, `$1${v};`);
  }
  cambiar('@media (prefers-reduced-motion: reduce)', `${CSS_EXTRA}\n@media (prefers-reduced-motion: reduce)`);
  cambiar('background: #070405;', `background: ${p.tokens['--stage']};`);
  // Luces neutras (la plantilla venía en guinda)
  cambiar('new THREE.HemisphereLight(0xffe3ea, 0x120b0e, 0.75)', 'new THREE.HemisphereLight(0xfff4e8, 0x0e0d0c, 0.75)');
  cambiar('color: 0x140d10, metalness: 0.3', 'color: 0x0e0e0d, metalness: 0.3');
  cambiar('color: 0x24171c, metalness: .5', 'color: 0x1d1c1a, metalness: .5');

  // Motor: nuevos equipos, acciones por diapositiva y animaciones
  cambiar('  const devices = { laptop: makeLaptop(), a: makePhone(), b: makePhone() };',
    MOTOR_EXTRA + '\n  const devices = Object.assign({ laptop: makeLaptop(), a: makePhone(), b: makePhone() }, EXTRA_DEVICES());');
  cambiar("SCENES.forEach((s) => ['laptop', 'a', 'b'].forEach((k) => s[k] && tex(s[k].tex)));",
    "SCENES.forEach((s) => { Object.keys(devices).forEach((k) => s[k] && s[k].tex && tex(s[k].tex)); if (s.cycle) Object.values(s.cycle).forEach((l) => Array.isArray(l) && l.forEach(tex)); if (s.act) tex(s.act.done); });");
  cambiar('if (d.screenMat.map === t)', 'if (d.screenMat && d.screenMat.map === t)');
  cambiar("for (const k of ['laptop', 'a', 'b']) {", 'for (const k of Object.keys(devices)) {');
  cambiar('d.texName = d.newTex; d.newTex = null; }\n    }\n  }', 'd.texName = d.newTex; d.newTex = null; }\n    }\n    onScene(i, performance.now());\n  }');
  cambiar('else lidAngle = lerp(OPEN, CLOSED, Math.sin(Math.PI * e));',
    'else if (d.lid) lidAngle = lerp(OPEN, CLOSED, Math.sin(Math.PI * e)); else if (d.screenMat) d.screenMat.color.setScalar(1 - 0.92 * Math.sin(Math.PI * e));');
  cambiar('const bob = reduce ? 0', 'const bob = reduce || d.still ? 0');
  cambiar('const sway = reduce ? 0', 'const sway = reduce || d.still ? 0');
  cambiar('    renderer.render(scene, camera);', '    afterFrame(now, time);\n    renderer.render(scene, camera);');

  // ---- Celular vertical: equipos 3D arriba, texto abajo con letra legible.
  // Todas las medidas cqw/cqh pasan a var(--u)/var(--v); en horizontal valen 1cqw/1cqh (idéntico a antes)
  // y en vertical se agrandan para que el texto se lea en un teléfono.
  const eIni = h.indexOf('<style>'), eFin = h.indexOf('</style>');
  h = h.slice(0, eIni) + h.slice(eIni, eFin).replace(/(\d*\.?\d+)cq([wh])/g, (_, n, e) => `calc(${n} * var(--${e === 'w' ? 'u' : 'v'}))`) + CSS_VERTICAL + h.slice(eFin);
  cambiar('  container-type: size; overflow: hidden;', '  container-type: size; overflow: hidden; --u: 1cqw; --v: 1cqh;');
  cambiar("  camera.position.set(0, 0.25, 9); camera.lookAt(0, 0, 0);",
    "  const vista = { x: 0, y: 0.25, z: 9, tx: 0, ty: 0 };\n  camera.position.set(0, 0.25, 9); camera.lookAt(0, 0, 0);");
  cambiar("  function resize() { const r = canvas.getBoundingClientRect(); renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false); }",
    `  function resize() {
    const r = canvas.getBoundingClientRect(); const w = Math.max(1, r.width), hh = Math.max(1, r.height);
    renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
    if (matchMedia('${VERTICAL}').matches) {
      // Encuadra la mitad derecha de la escena (donde viven los equipos) en el panel de arriba.
      const ancho = 2.55, alto = 2.35, t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      Object.assign(vista, { tx: 2.25, ty: -0.4, x: 2.25, y: -0.15, z: Math.max(ancho / (t * camera.aspect), alto / t) });
    } else Object.assign(vista, { x: 0, y: 0.25, z: 9, tx: 0, ty: 0 });
    camera.position.z = vista.z;
  }`);
  cambiar('    camera.position.x = lerp(camera.position.x, mx * 0.35, 0.05);\n    camera.position.y = lerp(camera.position.y, 0.25 - my * 0.25, 0.05);\n    camera.lookAt(0, 0, 0);',
    '    camera.position.x = lerp(camera.position.x, vista.x + mx * 0.35, 0.05);\n    camera.position.y = lerp(camera.position.y, vista.y - my * 0.25, 0.05);\n    camera.lookAt(vista.tx, vista.ty, 0);');

  const ini = h.indexOf('  <!-- 0 Logo -->');
  const fin = h.indexOf('  <img class="fallback"');
  h = h.slice(0, ini) + p.slides.join('\n') + '\n\n' + h.slice(fin);

  const sIni = h.indexOf('const SCENES = [');
  const sFin = h.indexOf('];', sIni) + 2;
  h = h.slice(0, sIni) + 'const SCENES = [\n' + p.scenes.map((s, i) => `    /* ${i} */ ${s},`).join('\n') + '\n  ];' + h.slice(sFin);

  writeFileSync(join(AQUI, p.carpeta, 'index.html'), h);
  console.log('ok', p.carpeta, p.slides.length, 'diapositivas');
}

construir(RESTAURANTE);
construir(BARRA);
