/* Cubo mágico: o cubo 3D (three.js r128, em cubo/vendor).
   Mostra o cubo, anima os giros, desenha a seta do próximo giro, destaca a peça escolhida
   (o resto fica apagado) e marca o lugar dela. Tocar num quadradinho avisa qual adesivo foi tocado.
   Um só cubo 3D para o app inteiro: ele muda de tela com montar(). */
(function (root) {
  'use strict';
  const M = root.Modelo;
  const COR = { U: '#FFD500', R: '#FF6A00', F: '#00A05A', D: '#FFFFFF', L: '#D7192D', B: '#0052C4', X: '#8c8f96' };
  const APAGADO = '#e4e5e9';
  const reduz = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const el = document.createElement('div');
  el.className = 'cubo3d';
  let ok = true, renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    if (!renderer.getContext()) throw new Error('sem webgl');
  } catch (e) { ok = false; }
  const api = { el, ok };
  if (!ok) {
    root.Cubo3D = api;
    return;
  }
  renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const raiz = new THREE.Group();
  scene.add(raiz);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8bac2, 0.95));
  const luz = new THREE.DirectionalLight(0xffffff, 0.42);
  luz.position.set(3, 7, 9);
  scene.add(luz);

  // vistas: sempre com a frente à mostra (é nela que as setas aparecem)
  const VISTAS = {
    cima: { x: 0.5, y: -0.62 },      // de cima, frente e direita
    cimaEsq: { x: 0.5, y: 0.62 },    // de cima, frente e esquerda
    baixo: { x: -0.5, y: -0.62 },    // de baixo, frente e direita
    baixoEsq: { x: -0.5, y: 0.62 },  // de baixo, frente e esquerda
  };
  let vistaAtual = 'cima';
  raiz.rotation.set(VISTAS.cima.x, VISTAS.cima.y, 0);

  // ---------------- peças ----------------
  function quadrado(w, r) {
    const s = new THREE.Shape(), h = w / 2;
    s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r); s.lineTo(h, h - r);
    s.quadraticCurveTo(h, h, h - r, h); s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h);
    return s;
  }
  function moldura(w, r, t) {
    const s = quadrado(w, r);
    const furo = quadrado(w - 2 * t, Math.max(0.02, r - t));
    s.holes.push(new THREE.Path(furo.getPoints(6).reverse()));
    return new THREE.ShapeGeometry(s, 6);
  }
  const geoAdesivo = new THREE.ShapeGeometry(quadrado(0.84, 0.13), 6);
  const geoMoldura = moldura(0.96, 0.17, 0.09);
  const geoCorpo = new THREE.BoxGeometry(0.97, 0.97, 0.97);
  const matCorpo = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.6 });
  const matCorpoApagado = new THREE.MeshStandardMaterial({ color: 0xc9cbd1, roughness: 0.7 });
  const matFoco = new THREE.MeshBasicMaterial({ color: 0x0c0c0c });
  const matDestino = new THREE.MeshBasicMaterial({ color: 0xff2d2d });
  const pecas = [], adesivos = [], molduras = [];
  const chave = (p) => p.join(',');
  const porPos = {};
  M.G.forEach((g, i) => (porPos[chave(g.p)] = porPos[chave(g.p)] || []).push(i));
  function orientar(obj, n) {
    if (n[2] === -1) obj.rotation.y = Math.PI;
    else if (n[0] === 1) obj.rotation.y = Math.PI / 2;
    else if (n[0] === -1) obj.rotation.y = -Math.PI / 2;
    else if (n[1] === 1) obj.rotation.x = -Math.PI / 2;
    else if (n[1] === -1) obj.rotation.x = Math.PI / 2;
  }
  for (const k in porPos) {
    const p = k.split(',').map(Number);
    const c = new THREE.Group();
    c.position.set(p[0], p[1], p[2]);
    c.userData.p = p;
    const corpo = new THREE.Mesh(geoCorpo, matCorpo);
    c.add(corpo);
    c.userData.corpo = corpo;
    for (const i of porPos[k]) {
      const n = M.G[i].n;
      const m = new THREE.Mesh(geoAdesivo, new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.35 }));
      m.position.set(n[0] * 0.489, n[1] * 0.489, n[2] * 0.489);
      orientar(m, n);
      m.userData.i = i;
      c.add(m);
      adesivos[i] = m;
      const f = new THREE.Mesh(geoMoldura, matFoco);
      f.position.set(n[0] * 0.492, n[1] * 0.492, n[2] * 0.492);
      orientar(f, n);
      f.visible = false;
      c.add(f);
      molduras[i] = f;
    }
    raiz.add(c);
    pecas.push(c);
  }

  // ---------------- estado e pintura ----------------
  let estado = M.solved();
  let foco = null, destino = null; // foco: chaves de peças; destino: posições
  const tmp = new THREE.Color(), tmp2 = new THREE.Color(APAGADO);
  function pintar() {
    const comFoco = foco && foco.length;
    const destinoIdx = new Set();
    if (destino) for (const pos of destino) for (const i of M.POS[pos].idx) destinoIdx.add(i);
    for (const c of pecas) c.userData.corpo.material = matCorpo;
    for (let i = 0; i < 54; i++) {
      const m = adesivos[i];
      tmp.set(COR[estado[i]] || COR.X);
      const pos = M.POS_OF[i];
      const ehCentro = M.POS[pos].tipo === 'centro';
      const daPeca = comFoco && !ehCentro && foco.includes(M.keyAt(estado, pos));
      if (comFoco && !daPeca && !ehCentro) tmp.lerp(tmp2, 0.78);
      m.material.color.copy(tmp);
      const fm = molduras[i];
      if (daPeca) { fm.visible = true; fm.material = matFoco; }
      else if (destinoIdx.has(i)) { fm.visible = true; fm.material = matDestino; }
      else fm.visible = false;
    }
    if (comFoco) {
      for (const c of pecas) {
        const pos = M.posName(c.userData.p);
        if (!pos || !M.POS[pos]) continue;
        if (M.POS[pos].tipo === 'centro' || !foco.includes(M.keyAt(estado, pos))) c.userData.corpo.material = matCorpoApagado;
      }
    }
    sujo = true;
  }

  // ---------------- seta do próximo giro ----------------
  const grupoSeta = new THREE.Group();
  raiz.add(grupoSeta);
  const matSeta = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const matBorda = new THREE.MeshBasicMaterial({ color: 0x0c0c0c, side: THREE.DoubleSide });
  function setaReta(x0, y0, x1, y1, larg, cab) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const hx = x1 - ux * cab * 1.15, hy = y1 - uy * cab * 1.15;
    const pts = [[x0 + nx * larg, y0 + ny * larg], [hx + nx * larg, hy + ny * larg], [hx + nx * cab, hy + ny * cab], [x1, y1], [hx - nx * cab, hy - ny * cab], [hx - nx * larg, hy - ny * larg], [x0 - nx * larg, y0 - ny * larg]];
    const s = new THREE.Shape();
    pts.forEach(([x, y], j) => (j ? s.lineTo(x, y) : s.moveTo(x, y)));
    return new THREE.ShapeGeometry(s);
  }
  // arco em volta do centro da face; dir 1 = sentido do relógio (visto de frente)
  function setaArco(r, a0, a1, larg, cab) {
    const dir = a1 < a0 ? -1 : 1;
    const ang = (cab * 1.2) / r;
    const ah = a1 - dir * ang;
    const s = new THREE.Shape();
    const N = 28;
    for (let j = 0; j <= N; j++) { const a = a0 + ((ah - a0) * j) / N; const x = Math.cos(a) * (r + larg), y = Math.sin(a) * (r + larg); j ? s.lineTo(x, y) : s.moveTo(x, y); }
    s.lineTo(Math.cos(ah) * (r + cab), Math.sin(ah) * (r + cab));
    s.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    s.lineTo(Math.cos(ah) * (r - cab), Math.sin(ah) * (r - cab));
    for (let j = N; j >= 0; j--) { const a = a0 + ((ah - a0) * j) / N; s.lineTo(Math.cos(a) * (r - larg), Math.sin(a) * (r - larg)); }
    return new THREE.ShapeGeometry(s);
  }
  function rotulo(txt) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = '#0c0c0c';
    g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.font = '700 64px Archivo, system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, 64, 68);
    const t = new THREE.CanvasTexture(cv);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
    sp.scale.set(0.5, 0.5, 0.5);
    sp.renderOrder = 10;
    return sp;
  }
  // monta a seta na face: plano 'F' (frente) ou 'U' (topo); forma = função (larg, cab) => geometria
  function pôrSeta(face, forma, extra) {
    const g = new THREE.Group();
    const borda = new THREE.Mesh(forma(0.15, 0.36, true), matBorda);
    const meio = new THREE.Mesh(forma(0.09, 0.28, false), matSeta);
    borda.position.z = 0; meio.position.z = 0.006;
    borda.renderOrder = 5; meio.renderOrder = 6;
    g.add(borda, meio);
    if (face === 'F') g.position.z = 1.53;
    else if (face === 'U') { g.position.y = 1.53; g.rotation.x = -Math.PI / 2; }
    if (extra) g.add(extra);
    grupoSeta.add(g);
  }
  function limparSeta() {
    while (grupoSeta.children.length) {
      const g = grupoSeta.children.pop();
      g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } });
    }
  }
  const RETAS = {
    R: [[1, -1.25, 1, 1.25]], L: [[-1, 1.25, -1, -1.25]], U: [[1.25, 1, -1.25, 1]], D: [[-1.25, -1, 1.25, -1]],
    y: [[1.25, 1, -1.25, 1], [1.25, 0, -1.25, 0], [1.25, -1, -1.25, -1]],
  };
  function seta(m) {
    limparSeta();
    if (!m) { sujo = true; kick(); return; }
    const f = m[0], vezes = M.turns(m), inv = vezes === 3;
    let dois = vezes === 2 ? rotulo('2×') : null;
    // o "2×" fica ao lado da ponta da seta, para dentro da face
    const junto = (x0, y0, x1, y1) => {
      const sp = dois; dois = null;
      if (f === 'y') sp.position.set(x1 - Math.sign(x1 - x0) * 0.3, 1.78, 0.12);
      else if (y0 === y1) sp.position.set(x1 - Math.sign(x1 - x0) * 0.42, y1 + (y1 > 0 ? -0.5 : 0.5), 0.12);
      else sp.position.set(x1 + (x1 > 0 ? -0.5 : 0.5), y1 - Math.sign(y1 - y0) * 0.42, 0.12);
      return sp;
    };
    if (RETAS[f]) {
      for (const [a, b, c, d] of RETAS[f]) {
        const [x0, y0, x1, y1] = inv ? [c, d, a, b] : [a, b, c, d];
        pôrSeta('F', (larg, cab, ehBorda) => setaReta(x0 - (ehBorda ? Math.sign(x1 - x0) * 0.05 : 0), y0 - (ehBorda ? Math.sign(y1 - y0) * 0.05 : 0), x1 + (ehBorda ? Math.sign(x1 - x0) * 0.06 : 0), y1 + (ehBorda ? Math.sign(y1 - y0) * 0.06 : 0), larg, cab), dois && junto(x0, y0, x1, y1));
      }
    } else if (f === 'F') {
      const horario = !inv;
      const [a0, a1] = horario ? [2.7, -0.75] : [0.44, 3.89];
      pôrSeta('F', (larg, cab, ehBorda) => setaArco(1.02, a0 + (ehBorda ? (horario ? 0.05 : -0.05) : 0), a1 + (ehBorda ? (horario ? -0.05 : 0.05) : 0), larg, cab), dois && (() => { dois.position.set(0, 0, 0.12); return dois; })());
    } else if (f === 'B') {
      const [x0, x1] = inv ? [-1.25, 1.25] : [1.25, -1.25];
      pôrSeta('U', (larg, cab, ehBorda) => setaReta(x0 - (ehBorda ? Math.sign(x1 - x0) * 0.05 : 0), 1, x1 + (ehBorda ? Math.sign(x1 - x0) * 0.06 : 0), 1, larg, cab), dois && junto(x0, 1, x1, 1));
    }
    sujo = true; kick();
  }

  // ---------------- desenho sob demanda ----------------
  let sujo = true, raf = 0, anim = null, tween = null, arrastando = false;
  function quadro(t) {
    raf = 0;
    if (anim) {
      const k = Math.min(1, (t - anim.t0) / anim.dur), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      anim.pivo.rotation[anim.eixo] = anim.ang * e;
      sujo = true;
      if (k >= 1) terminar();
    }
    if (tween) {
      const k = Math.min(1, (t - tween.t0) / tween.dur), e = 1 - (1 - k) ** 3;
      raiz.rotation.x = tween.x0 + (tween.x1 - tween.x0) * e;
      raiz.rotation.y = tween.y0 + (tween.y1 - tween.y0) * e;
      sujo = true;
      if (k >= 1) tween = null;
    }
    if (sujo && el.isConnected && el.clientWidth) { renderer.render(scene, cam); sujo = false; }
    if (anim || tween || fila.length) raf = requestAnimationFrame(quadro);
  }
  function kick() { sujo = true; if (!raf) raf = requestAnimationFrame(quadro); }

  // ---------------- fila de giros ----------------
  let fila = [], duracao = reduz ? 120 : 420;
  function comecar() {
    if (anim || !fila.length) return;
    const job = fila[0];
    const b = M.BASE[job.m[0]];
    if (!b) { fila.shift(); if (job.fim) job.fim(); return comecar(); }
    const t = M.turns(job.m), [eixo, camadas, q] = b;
    const pivo = new THREE.Group();
    raiz.add(pivo);
    const EIXO = { x: 0, y: 1, z: 2 };
    for (const c of pecas) if (camadas.includes(c.userData.p[EIXO[eixo]])) pivo.add(c);
    if (job.semSeta !== true) limparSeta();
    anim = { job, pivo, eixo, ang: (q * (t === 3 ? -1 : t) * Math.PI) / 2, t0: performance.now(), dur: (job.dur || duracao) * (t === 2 ? 1.5 : 1) };
    kick();
  }
  function soltar() {
    const { pivo } = anim;
    pivo.rotation.set(0, 0, 0);
    for (const c of [...pivo.children]) raiz.add(c);
    raiz.remove(pivo);
  }
  function terminar() {
    const { job } = anim;
    soltar();
    anim = null;
    fila.shift();
    estado = M.apply(estado, [job.m]);
    pintar();
    if (job.cada) job.cada(estado);
    if (job.fim) job.fim(estado);
    comecar();
  }
  function tocar(giros, o = {}) {
    const lista = M.parse(giros);
    return new Promise((res) => {
      if (!lista.length) return res(estado);
      lista.forEach((m, j) => fila.push({ m, dur: o.dur, cada: o.cada, fim: j === lista.length - 1 ? res : null }));
      comecar();
    });
  }
  function parar() {
    if (anim) { soltar(); anim = null; }
    const pend = fila;
    fila = [];
    pend.forEach((j) => j.fim && j.fim(estado));
    pintar();
  }
  function definir(s) { parar(); estado = s.slice(); pintar(); kick(); }

  // ---------------- vistas ----------------
  const visivel = (n, v) => {
    // raiz.rotation em XYZ: primeiro em volta de y, depois de x; a câmera olha do +z
    const cy = Math.cos(v.y), sy = Math.sin(v.y), cx = Math.cos(v.x), sx = Math.sin(v.x);
    const x1 = n[0] * cy + n[2] * sy, z1 = -n[0] * sy + n[2] * cy, y1 = n[1];
    const z2 = y1 * sx + z1 * cx;
    return z2 > 0.2;
  };
  function irPara(nome) {
    const v = VISTAS[nome] || VISTAS.cima;
    vistaAtual = nome;
    tween = { x0: raiz.rotation.x, y0: raiz.rotation.y, x1: v.x, y1: v.y, t0: performance.now(), dur: reduz ? 1 : 520 };
    kick();
  }
  // escolhe a vista em que mais se vê a peça em destaque e o lugar dela
  function vistaAuto() {
    const alvo = [];
    if (foco) for (const k of foco) { const p = M.locate(estado, k); if (p) alvo.push(...M.POS[p].idx); }
    if (destino) for (const p of destino) alvo.push(...M.POS[p].idx);
    if (!alvo.length) return irPara('cima');
    let melhor = vistaAtual, nota = -1;
    for (const nome of [vistaAtual, 'cima', 'cimaEsq', 'baixo', 'baixoEsq']) {
      const n = alvo.filter((i) => visivel(M.G[i].n, VISTAS[nome])).length + (nome === vistaAtual ? 0.5 : 0);
      if (n > nota) { nota = n; melhor = nome; }
    }
    if (melhor !== vistaAtual || Math.abs(raiz.rotation.x - VISTAS[melhor].x) > 0.01 || Math.abs(raiz.rotation.y - VISTAS[melhor].y) > 0.01) irPara(melhor);
  }

  // ---------------- arrastar e tocar ----------------
  let lx = 0, ly = 0, x0 = 0, y0 = 0, t0 = 0, aoTocar = null;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  el.addEventListener('pointerdown', (e) => {
    arrastando = true; lx = x0 = e.clientX; ly = y0 = e.clientY; t0 = performance.now();
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
  });
  el.addEventListener('pointermove', (e) => {
    if (!arrastando) return;
    if (Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
    tween = null;
    raiz.rotation.y += (e.clientX - lx) * 0.011;
    raiz.rotation.x = Math.max(-1.35, Math.min(1.35, raiz.rotation.x + (e.clientY - ly) * 0.011));
    lx = e.clientX; ly = e.clientY;
    vistaAtual = '';
    kick();
  });
  const solta = (e) => {
    if (!arrastando) return;
    arrastando = false;
    const curto = Math.hypot(e.clientX - x0, e.clientY - y0) < 8 && performance.now() - t0 < 600;
    if (curto && aoTocar && e.type === 'pointerup') {
      const r = el.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, cam);
      const hit = ray.intersectObjects(adesivos, false)[0];
      if (hit) aoTocar(hit.object.userData.i);
    }
  };
  el.addEventListener('pointerup', solta);
  el.addEventListener('pointercancel', solta);

  // ---------------- tamanho ----------------
  function medir() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    const meio = 2.75, tf = Math.tan((14 * Math.PI) / 180);
    cam.position.set(0, 0, Math.max(meio / tf, meio / (tf * cam.aspect)));
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    kick();
  }
  if (root.ResizeObserver) new ResizeObserver(medir).observe(el);
  pintar();

  Object.assign(api, {
    get estado() { return estado.slice(); },
    get ocupado() { return !!anim || fila.length > 0; },
    definir, tocar, parar, seta, kick, medir,
    destacar(f, d) { foco = f && f.length ? f.slice() : null; destino = d && d.length ? d.slice() : null; pintar(); kick(); },
    vista(nome) { if (nome === 'auto') vistaAuto(); else irPara(nome || 'cima'); },
    velocidade(ms) { duracao = reduz ? 120 : ms; },
    aoTocar(fn) { aoTocar = fn; },
    montar(slot) { if (el.parentNode !== slot) slot.appendChild(el); medir(); kick(); },
    COR,
  });
  root.Cubo3D = api;
})(typeof self !== 'undefined' ? self : this);
