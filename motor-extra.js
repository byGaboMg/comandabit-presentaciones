  // ======================================================================
  // EXTRAS COMANDABIT (lo inyecta generar.mjs en la plantilla 3D):
  // mesa con etiqueta NFC, mostrador con ticket, tele de llamado, monitor de
  // cocina, impresora de tickets, tarjeta de lealtad y líneas de flujo.
  // Cada diapositiva puede pedir, además de las poses:
  //   act:   { dev:'a', on:'mesa', idle:'bloqueo', done:'movil_x', lift, period }  → el celular se acerca y "toca"
  //   cycle: { every: 3, a: ['tex1','tex2'], laptop: [...] }                       → cambia pantallas en bucle
  //   flow:  [[x,y,z], ...]                                                         → línea con puntos que viajan
  //   pulse: 'mesa' · print: true · anuncio: true · sellos: true
  // ======================================================================
  const C_SOFT = new THREE.Color(css('--accent-soft'));
  const C_RIM = new THREE.Color(css('--light-rim'));
  const F_DISP = '"Archivo", "Arial Narrow", Arial, sans-serif', F_BODY = '"IBM Plex Sans", Arial, sans-serif';
  const CANVAS_TEX = [];
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.redraw = (...a) => { if (a.length) t.args = a; x.clearRect(0, 0, w, h); draw(x, w, h, ...(t.args || [])); t.needsUpdate = true; };
    t.redraw(); CANVAS_TEX.push(t); return t;
  }
  if (document.fonts) document.fonts.ready.then(() => CANVAS_TEX.forEach((t) => t.redraw()));
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  function nfcIcon(x, cx, cy, s, color) { // ícono "sin contacto": punto y tres ondas
    x.save(); x.strokeStyle = color; x.fillStyle = color; x.lineCap = 'round'; x.lineWidth = s * 0.11;
    x.beginPath(); x.arc(cx - s * 0.42, cy, s * 0.09, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx - s * 0.42, cy, s * (0.32 + i * 0.27), -0.75, 0.75); x.stroke(); }
    x.restore();
  }
  function radial(size, stops) { return canvasTex(size, size, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, w, w); }); }
  const GLOW = radial(256, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]);
  const DOT = radial(64, [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']]);
  const add = (m) => { m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending; return m; };
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // Madera (mesa y mostrador)
  const WOOD = canvasTex(1024, 1024, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#6a4830'); g.addColorStop(1, '#4e331f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) {
      const y0 = rnd() * h, dark = rnd() < 0.55; x.strokeStyle = dark ? `rgba(28,16,8,${0.08 + rnd() * 0.2})` : `rgba(150,108,72,${0.06 + rnd() * 0.14})`;
      x.lineWidth = 1 + rnd() * 4; x.beginPath();
      for (let X = 0; X <= w; X += 16) { const Y = y0 + Math.sin(X / 170 + i) * 12 + Math.sin(X / 47 + i * 2) * 3; X ? x.lineTo(X, Y) : x.moveTo(X, Y); }
      x.stroke();
    }
  });
  const topMat = new THREE.MeshStandardMaterial({ map: WOOD, roughness: 0.48, metalness: 0.05 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x3b281b, roughness: 0.6 });

  // Pantallas dibujadas: celular bloqueado (antes de tocar la etiqueta) y cámara lista para escanear.
  texCache.bloqueo = canvasTex(540, 1200, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w * 0.4, h); g.addColorStop(0, css('--stage-2')); g.addColorStop(1, css('--accent')); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `700 150px ${F_DISP}`; x.fillText('13:45', w / 2, 330);
    x.font = `500 32px ${F_BODY}`; x.fillStyle = 'rgba(255,255,255,.72)'; x.fillText('viernes, 11 de diciembre', w / 2, 390);
    x.strokeStyle = css('--accent-soft'); x.lineWidth = 5; x.beginPath(); x.arc(w / 2, 880, 84, 0, Math.PI * 2); x.stroke();
    nfcIcon(x, w / 2 + 14, 880, 92, css('--accent-soft'));
    x.fillStyle = '#fff'; x.font = `600 34px ${F_BODY}`; x.fillText('Acerca tu celular', w / 2, 1030);
    x.fillStyle = 'rgba(255,255,255,.7)'; x.font = `500 28px ${F_BODY}`; x.fillText('a la etiqueta de la mesa', w / 2, 1072);
  });
  texCache.escaner = canvasTex(540, 1200, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d1f1c'); g.addColorStop(1, '#0c0d0c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `600 36px ${F_BODY}`; x.fillText('Escanea el código', w / 2, 250);
    x.fillStyle = 'rgba(255,255,255,.65)'; x.font = `500 28px ${F_BODY}`; x.fillText('QR de tu ticket', w / 2, 292);
    const s = 330, X = (w - s) / 2, Y = 430, L = 70; x.strokeStyle = css('--accent-soft'); x.lineWidth = 9; x.lineCap = 'round';
    [[X, Y, 1, 1], [X + s, Y, -1, 1], [X, Y + s, 1, -1], [X + s, Y + s, -1, -1]].forEach(([a, b, dx, dy]) => { x.beginPath(); x.moveTo(a, b + dy * L); x.lineTo(a, b); x.lineTo(a + dx * L, b); x.stroke(); });
    x.fillStyle = css('--light-rim'); x.globalAlpha = 0.85; x.fillRect(X + 20, Y + s * 0.55, s - 40, 5); x.globalAlpha = 1;
  });

  // ---------------------------------------------------------------- Mesa con etiqueta NFC y tarjeta QR
  function makeMesa() {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.1, 72), [edgeMat, topMat, edgeMat]); top.position.y = -0.05; g.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 20), bodyMat); leg.position.y = -1.4; g.add(leg);
    const tagTex = canvasTex(512, 512, (x, w) => {
      const gr = x.createLinearGradient(0, 0, w, w); gr.addColorStop(0, css('--stage-2')); gr.addColorStop(1, '#0b0a09');
      rr(x, 6, 6, w - 12, w - 12, 70); x.fillStyle = gr; x.fill(); x.lineWidth = 8; x.strokeStyle = css('--accent-glow'); x.stroke();
      nfcIcon(x, w / 2 + 30, 215, 190, css('--accent-soft'));
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `700 44px ${F_DISP}`; x.fillText('ACERCA TU', w / 2, 400); x.fillText('CELULAR', w / 2, 448);
    });
    const tag = new THREE.Mesh(screenGeo(0.62, 0.62, 0.07), new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.3, metalness: 0.1, emissive: C_SOFT, emissiveIntensity: 0 }));
    tag.rotation.x = -Math.PI / 2; tag.position.set(0.3, 0.006, 0.45); g.add(tag);
    // tarjeta de pie con QR
    const qrTex = canvasTex(400, 560, (x, w, h) => {
      x.fillStyle = '#f7f3ec'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#2a2622'; x.textAlign = 'center'; x.font = `700 40px ${F_DISP}`; x.fillText('Tu cuenta', w / 2, 66);
      const n = 25, cs = 10, X0 = (w - n * cs) / 2, Y0 = 96; let s = 11;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { s = (s * 16807) % 2147483647; if (s % 100 < 47) x.fillRect(X0 + i * cs, Y0 + j * cs, cs, cs); }
      [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([a, b]) => { x.fillStyle = '#f7f3ec'; x.fillRect(X0 + a * cs - cs, Y0 + b * cs - cs, 9 * cs, 9 * cs); x.fillStyle = '#2a2622'; x.fillRect(X0 + a * cs, Y0 + b * cs, 7 * cs, 7 * cs); x.fillStyle = '#f7f3ec'; x.fillRect(X0 + (a + 1) * cs, Y0 + (b + 1) * cs, 5 * cs, 5 * cs); x.fillStyle = '#2a2622'; x.fillRect(X0 + (a + 2) * cs, Y0 + (b + 2) * cs, 3 * cs, 3 * cs); });
      nfcIcon(x, 120, 450, 54, css('--accent'));
      x.fillStyle = '#2a2622'; x.textAlign = 'left'; x.font = `600 25px ${F_BODY}`; x.fillText('Escanea o acerca', 150, 442); x.fillText('tu celular', 150, 474);
      x.fillStyle = css('--accent'); x.fillRect(0, h - 26, w, 26);
    });
    const card = new THREE.Group(); card.position.set(-0.75, 0.4, -0.5); card.rotation.set(-0.16, 0.4, 0);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.78), new THREE.MeshStandardMaterial({ map: qrTex, roughness: 0.5 })); card.add(face);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.82, 0.04), bodyMat); back.position.z = -0.025; card.add(back);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.3), bodyMat); foot.position.set(0, -0.4, -0.05); card.add(foot);
    g.add(card);
    const rings = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.39, 64), add(new THREE.MeshBasicMaterial({ color: C_SOFT, opacity: 0, side: THREE.DoubleSide })));
      m.rotation.x = -Math.PI / 2; m.position.set(0.3, 0.03, 0.45); g.add(m); return m;
    });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), add(new THREE.MeshBasicMaterial({ map: GLOW, color: C_SOFT, opacity: 0 })));
    glow.rotation.x = -Math.PI / 2; glow.position.set(0.3, 0.02, 0.45); g.add(glow);
    return { group: g, kind: 'prop', still: true, spot: tag, tag, rings, glow, pulseAt: -99 };
  }

  // ---------------------------------------------------------------- Mostrador con ticket impreso
  function makeMostrador() {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 2.1), [edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat]); top.position.y = -0.07; g.add(top);
    const front = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.6, 0.1), bodyMat); front.position.set(0, -1.45, 0.92); g.add(front);
    const t = loader.load(`${IMG_DIR}movil_ticket${IMG_EXT}`); t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const ticket = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 1.64), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    ticket.rotation.x = -Math.PI / 2; ticket.position.set(0.5, 0.006, -0.05); g.add(ticket);
    const spot = new THREE.Object3D(); spot.position.set(0.5, 0, -0.05 + 0.45); g.add(spot);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1, 40, 1, true), add(new THREE.MeshBasicMaterial({ color: C_RIM, opacity: 0, side: THREE.DoubleSide })));
    g.add(beam);
    return { group: g, kind: 'prop', still: true, spot, beam, pulseAt: -99 };
  }

  // ---------------------------------------------------------------- Pantallas: tele de llamado y monitor de cocina
  function frameScreen(g, sw, sh) {
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(sw + 0.14, sh + 0.14, 0.06), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 8 }), bodyMat);
    body.geometry.translate(0, 0, -0.08); g.add(body);
    const bez = new THREE.Mesh(screenGeo(sw + 0.1, sh + 0.1, 0.05), darkMat); bez.position.z = 0.012; g.add(bez);
    const screenMat = new THREE.MeshBasicMaterial({ toneMapped: false });
    const screen = new THREE.Mesh(screenGeo(sw, sh, 0.02), screenMat); screen.position.z = 0.015; g.add(screen);
    return screenMat;
  }
  function makeTele() {
    const g = new THREE.Group(); const sw = 3.2, sh = 2.0;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(sw * 1.9, sh * 2.1), add(new THREE.MeshBasicMaterial({ map: GLOW, color: C_RIM, opacity: 0.18 })));
    halo.position.z = -0.3; g.add(halo);
    const screenMat = frameScreen(g, sw, sh);
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.3), bodyMat); mount.position.z = -0.25; g.add(mount);
    const waves = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.37, 40, 1, -0.75, 1.5), add(new THREE.MeshBasicMaterial({ color: C_SOFT, opacity: 0, side: THREE.DoubleSide })));
      m.position.set(sw / 2 + 0.2, 0.35, 0.05); g.add(m); return m;
    });
    return { group: g, screenMat, kind: 'screen', halo, waves };
  }
  function makeMonitor() {
    const g = new THREE.Group(); const sw = 2.8, sh = 1.75;
    const screenMat = frameScreen(g, sw, sh);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.08), bodyMat); neck.position.set(0, -sh / 2 - 0.4, -0.12); g.add(neck);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.05, 48), bodyMat); base.scale.z = 0.6; base.position.set(0, -sh / 2 - 0.86, -0.1); g.add(base);
    const sh2 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    sh2.rotation.x = -Math.PI / 2; sh2.position.set(0, -sh / 2 - 0.9, -0.1); g.add(sh2);
    return { group: g, screenMat, kind: 'screen' };
  }

  // ---------------------------------------------------------------- Impresora de tickets
  function makeImpresora() {
    const g = new THREE.Group(); const W = 1.2, H = 0.78, D = 1.15;
    const shell = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(W, D, 0.16), { depth: H, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 10 }),
      new THREE.MeshStandardMaterial({ color: 0x1c1b19, roughness: 0.42, metalness: 0.35 }));
    shell.geometry.rotateX(-Math.PI / 2); g.add(shell);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.02, D * 0.55), new THREE.MeshStandardMaterial({ color: 0x2a2826, roughness: 0.35, metalness: 0.4 })); lid.position.set(0, H + 0.045, -0.2); g.add(lid);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.02, 0.05), new THREE.MeshBasicMaterial({ color: 0x050505 })); slot.position.set(0, H + 0.05, 0.14); g.add(slot);
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: C_RIM })); led.position.set(0.42, H * 0.6, D / 2 + 0.045); g.add(led);
    const t = loader.load(`${IMG_DIR}movil_ticket${IMG_EXT}`); t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 1.64).translate(0, 0.82, 0), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, side: THREE.DoubleSide }));
    paper.position.set(0, H + 0.05, 0.14); paper.rotation.x = -0.1; g.add(paper);
    const sh2 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.0), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    sh2.rotation.x = -Math.PI / 2; sh2.position.y = -0.03; g.add(sh2);
    return { group: g, kind: 'prop', still: true, paper, ptex: t, H };
  }

  // ---------------------------------------------------------------- Tarjeta de lealtad
  function makeTarjeta() {
    const g = new THREE.Group(); const w = 2.1, h = 1.32;
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(w, h, 0.1), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 10 }), bodyMat);
    body.geometry.translate(0, 0, -0.03); g.add(body);
    const face = canvasTex(1000, 628, (x, W, H, n = 7) => {
      const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, css('--stage-2')); gr.addColorStop(1, css('--accent')); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      const sh = x.createLinearGradient(0, 0, W, 0); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.07)'); sh.addColorStop(0.65, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = `800 54px ${F_DISP}`; x.fillText('Comandabit', 60, 96);
      x.fillStyle = css('--accent-soft'); x.font = `600 28px ${F_BODY}`; x.fillText('TARJETA DE LEALTAD', 62, 140);
      nfcIcon(x, W - 90, 86, 70, 'rgba(255,255,255,.8)');
      for (let i = 0; i < 10; i++) {
        const cx = 140 + (i % 5) * 180, cy = 262 + Math.floor(i / 5) * 150;
        x.beginPath(); x.arc(cx, cy, 54, 0, Math.PI * 2);
        if (i < n) { x.fillStyle = css('--accent-soft'); x.fill(); x.strokeStyle = css('--stage'); x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - 22, cy + 2); x.lineTo(cx - 5, cy + 19); x.lineTo(cx + 25, cy - 18); x.stroke(); }
        else { x.setLineDash([10, 10]); x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.4)'; x.stroke(); x.setLineDash([]); }
      }
      x.fillStyle = '#fff'; x.font = `600 34px ${F_BODY}`;
      x.fillText(n >= 10 ? '¡Tu siguiente pedido va por la casa!' : `${n} de 10 sellos`, 62, 572);
      x.textAlign = 'right'; x.fillStyle = 'rgba(255,255,255,.7)'; x.font = `500 28px ${F_BODY}`; if (n < 10) x.fillText('Sofía M.', W - 60, 572);
    });
    const front = new THREE.Mesh(screenGeo(w - 0.02, h - 0.02, 0.09), new THREE.MeshStandardMaterial({ map: face, roughness: 0.3, metalness: 0.25 }));
    front.position.z = 0.012; g.add(front);
    return { group: g, kind: 'prop', face, stamps: -1 };
  }

  function EXTRA_DEVICES() {
    const usa = (k) => SCENES.some((s) => s[k]);
    const out = {};
    if (usa('mesa')) out.mesa = makeMesa();
    if (usa('mostrador')) out.mostrador = makeMostrador();
    if (usa('tele')) out.tele = makeTele();
    if (usa('monitor')) out.monitor = makeMonitor();
    if (usa('impresora')) out.impresora = makeImpresora();
    if (usa('tarjeta')) out.tarjeta = makeTarjeta();
    return out;
  }

  // ---------------------------------------------------------------- Flujos (línea punteada con luces que viajan)
  let flowObj = null;
  function setFlow(pts) {
    if (flowObj) { scene.remove(flowObj.g); flowObj = null; }
    if (!pts) return;
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const g = new THREE.Group(); const n = 90; const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = curve.getPointAt(i / (n - 1)); pos.set([v.x, v.y, v.z], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dotsMat = add(new THREE.PointsMaterial({ map: DOT, color: C_SOFT, size: 0.055, opacity: 0 }));
    g.add(new THREE.Points(geo, dotsMat));
    const travelers = [0, 1, 2].map(() => { const s = new THREE.Sprite(add(new THREE.SpriteMaterial({ map: GLOW, color: C_SOFT, opacity: 0 }))); s.scale.setScalar(0.36); g.add(s); return s; });
    scene.add(g); flowObj = { g, curve, dotsMat, travelers };
  }

  // ---------------------------------------------------------------- Estado por diapositiva y animaciones
  const SC = { t0: 0, start: 0 };
  function setMap(d, name) { d.screenMat.map = tex(name); d.screenMat.needsUpdate = true; d.texName = name; }
  function swapTex(d, name, now) { d.from = { p: d.cur.p.slice(), r: d.cur.r.slice(), s: d.cur.s }; d.t0 = now; d.newTex = name; d.flip = true; d.swapped = false; }
  function onScene(i, now) {
    const S = SCENES[i] || {};
    SC.t0 = now; SC.start = (now + DUR) / 1000;
    setFlow(S.flow);
    Object.values(devices).forEach((d) => { d.cycIdx = 0; });
    if (S.act) S.act.last = -1;
    if (devices.tarjeta) devices.tarjeta.stamps = -1;
  }
  const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _hp = new THREE.Vector3();
  function runAct(A, time, lt) {
    const ph = devices[A.dev], sf = devices[A.on]; if (!ph || !sf) return;
    const P = A.period || 6.5; const n = Math.floor(lt / P), c = lt - n * P;
    let k = 0;
    if (c < 0.6) k = 0; else if (c < 1.8) k = ease((c - 0.6) / 1.2); else if (c < 2.6) k = 1; else if (c < 3.7) k = 1 - ease((c - 2.6) / 1.1);
    if (c < 0.6 && ph.texName !== A.idle) setMap(ph, A.idle);
    if (c >= 1.95 && A.last !== n) { A.last = n; setMap(ph, A.done); sf.pulseAt = time; }
    const shadow = ph.group.children[ph.group.children.length - 1]; shadow.visible = k < 0.05;
    if (sf.beam) sf.beam.material.opacity = k > 0.92 ? 0.22 + 0.12 * Math.sin(time * 14) : 0;
    if (k <= 0) return;
    sf.group.updateMatrixWorld(true);
    sf.spot.getWorldPosition(_v);
    sf.group.getWorldQuaternion(_q2); _n.set(0, 1, 0).applyQuaternion(_q2);
    const lift = (A.lift || 0.1) * sf.group.scale.x;
    _v.addScaledVector(_n, lift);
    if (sf.beam) { sf.beam.position.copy(sf.spot.position).add(new THREE.Vector3(0, (A.lift || 0.1) / 2, 0)); sf.beam.scale.set(1, A.lift || 0.1, 1); }
    _q2.multiply(_qx);
    _hp.copy(ph.group.position); _q1.copy(ph.group.quaternion);
    ph.group.position.lerpVectors(_hp, _v, k).addScaledVector(_n, Math.sin(Math.PI * k) * 0.3);
    ph.group.quaternion.copy(_q1).slerp(_q2, k);
  }
  function afterFrame(now, time) {
    const S = SCENES[cur] || {}; const lt = time - SC.start;
    // Pulso de la etiqueta NFC: al tocarla, o en bucle si la diapositiva lo pide
    const m = devices.mesa;
    if (m) {
      if (S.pulse === 'mesa' && lt > 0 && time - m.pulseAt > 2.4) m.pulseAt = time;
      const dt = time - m.pulseAt;
      m.rings.forEach((r, k) => { const u = (dt - k * 0.2) / 1.2; const on = u > 0 && u < 1; r.material.opacity = on ? (1 - u) * 0.95 : 0; r.scale.setScalar(on ? 1 + u * 3.4 : 1); });
      m.glow.material.opacity = Math.max(0, 1 - dt / 1.4) * 0.8 + 0.12 + 0.06 * Math.sin(time * 2.4);
      m.tag.material.emissiveIntensity = Math.max(0, 1 - dt / 1.2) * 0.5;
    }
    // Tele: halo y ondas de sonido cuando anuncia un turno
    const t = devices.tele;
    if (t) {
      const anuncia = S.anuncio && /anuncio/.test(t.texName || '');
      t.waves.forEach((w, k) => { const u = (time * 0.8 + k / 3) % 1; w.material.opacity = anuncia ? (1 - u) * 0.9 : 0; w.scale.setScalar(1 + u * 2.4); });
      t.halo.material.opacity = 0.16 + (anuncia ? 0.2 + 0.1 * Math.sin(time * 5) : 0);
    }
    // Impresora: el ticket sale, se queda y se corta
    const p = devices.impresora;
    if (p) {
      let f = 1, up = 0, op = 1;
      if (S.print && lt > -0.3) { const c = Math.max(0, lt) % 6.6; if (c < 2.6) f = Math.max(0.02, Math.floor((c / 2.6) * 30) / 30); else if (c > 5.7) { const u = (c - 5.7) / 0.9; up = u * 0.7; op = 1 - u; } }
      p.paper.scale.y = f; p.ptex.repeat.set(1, f); p.ptex.offset.set(0, 1 - f);
      p.paper.position.y = p.H + 0.05 + up; p.paper.material.opacity = op;
    }
    // Tarjeta de lealtad: se van sumando sellos
    const tj = devices.tarjeta;
    if (tj && S.sellos && lt > 0) { const n = Math.min(10, 3 + Math.floor(lt / 0.8) % 11); if (n !== tj.stamps) { tj.stamps = n; tj.face.redraw(n); } }
    // Pantallas que cambian solas
    if (S.cycle && lt > 0) {
      for (const [k, list] of Object.entries(S.cycle)) {
        if (!Array.isArray(list) || !devices[k]) continue;
        const idx = Math.floor(lt / (S.cycle.every || 3)) % list.length; const d = devices[k];
        if (idx !== d.cycIdx) { d.cycIdx = idx; if (list[idx] !== d.texName) swapTex(d, list[idx], now); }
      }
    }
    if (S.act && lt > 0) runAct(S.act, time, lt);
    // Flujo
    if (flowObj) {
      const fade = Math.max(0, Math.min(1, (now - SC.t0 - DUR * 0.7) / 600));
      flowObj.dotsMat.opacity = 0.5 * fade;
      flowObj.travelers.forEach((s, k) => { const u = (time * 0.24 + k / 3) % 1; s.position.copy(flowObj.curve.getPointAt(u)); s.material.opacity = fade * Math.sin(Math.PI * u); });
    }
  }
