/* Cubo mágico: ler o cubo pela câmera.
   Cores (funciona no Node também): converte o que a câmera viu em cores do cubo.
   Cada cor aparece 9 vezes; o centro de cada face já se sabe pela ordem das faces.
   As 54 leituras são separadas juntas (cada cor fica com 9), o que aguenta luz amarelada e sombra.
   Camera (só no navegador): abre a câmera traseira e lê os 9 quadradinhos dentro da grade. */
(function (root) {
  'use strict';
  const M = root.Modelo || require('./modelo.js');

  // ordem de leitura: as quatro faces de lado (girando o cubo para a esquerda), depois o topo e a base
  const ORDEM = [
    { face: 'F', cor: 'F', como: 'Verde de frente para a câmera, amarelo em cima', cima: 'U' },
    { face: 'R', cor: 'R', como: 'Gire o cubo para a esquerda: laranja de frente, amarelo em cima', cima: 'U' },
    { face: 'B', cor: 'B', como: 'Gire de novo para a esquerda: azul de frente, amarelo em cima', cima: 'U' },
    { face: 'L', cor: 'L', como: 'Mais uma vez para a esquerda: vermelho de frente, amarelo em cima', cima: 'U' },
    { face: 'U', cor: 'U', como: 'Volte o verde para a frente e incline o cubo: amarelo de frente para a câmera, verde embaixo', baixo: 'F' },
    { face: 'D', cor: 'D', como: 'Incline para o outro lado: branco de frente para a câmera, verde em cima', cima: 'F' },
  ];

  // ---------------- cor ----------------
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  function lab(rgb) {
    const R = lin(rgb[0]), G = lin(rgb[1]), B = lin(rgb[2]);
    const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const fx = f(X), fy = f(Y), fz = f(Z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }
  // cores típicas de um cubo com luz comum (ponto de partida)
  const TIPICO = { U: [82, -2, 78], R: [62, 50, 66], F: [56, -52, 30], D: [92, 0, 2], L: [44, 58, 34], B: [36, 14, -52] };
  function dist(a, b) {
    const dl = (a[0] - b[0]) * 0.45, da = a[1] - b[1], db = a[2] - b[2];
    return Math.sqrt(dl * dl + da * da + db * db);
  }
  // corrige o tom da luz pelo branco: escala o RGB para o branco ficar neutro
  function balanco(amostras, brancos) {
    if (!brancos.length) return amostras;
    const m = [0, 1, 2].map((j) => brancos.reduce((s, x) => s + lin(x[j]), 0) / brancos.length);
    const alvo = (m[0] + m[1] + m[2]) / 3;
    const ganho = m.map((v) => (v > 0.02 ? alvo / v : 1));
    const volta = (v) => { v = Math.max(0, Math.min(1, v)); return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055); };
    return amostras.map((x) => (x ? [0, 1, 2].map((j) => volta(lin(x[j]) * ganho[j])) : x));
  }

  // húngaro (menor custo total), matriz n x n
  function hungaro(C) {
    const n = C.length, INF = 1e18;
    const u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0), p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      p[0] = i;
      let j0 = 0;
      const minv = new Array(n + 1).fill(INF), used = new Array(n + 1).fill(false);
      do {
        used[j0] = true;
        const i0 = p[j0];
        let delta = INF, j1 = 0;
        for (let j = 1; j <= n; j++) {
          if (used[j]) continue;
          const cur = C[i0 - 1][j - 1] - u[i0] - v[j];
          if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
          if (minv[j] < delta) { delta = minv[j]; j1 = j; }
        }
        for (let j = 0; j <= n; j++) {
          if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
        }
        j0 = j1;
      } while (p[j0] !== 0);
      do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
    }
    const res = new Array(n);
    for (let j = 1; j <= n; j++) if (p[j]) res[p[j] - 1] = j - 1;
    return res;
  }

  // uma face sozinha (na hora da leitura): cada quadradinho vai para a cor mais perto
  function classificarFace(amostras9, ancoras) {
    const ref = Object.assign({}, TIPICO, ancoras || {});
    return amostras9.map((rgb) => {
      const l = lab(rgb);
      let melhor = 'D', d = Infinity;
      for (const c in ref) { const x = dist(l, ref[c]); if (x < d) { d = x; melhor = c; } }
      return melhor;
    });
  }

  // o cubo inteiro: amostras[54] (RGB, ordem URFDLB), travados[54] (cor escolhida à mão ou null)
  // devolve as 54 cores, com cada cor 9 vezes
  function classificarCubo(amostras, travados) {
    travados = travados || [];
    const centro = (f) => M.FACES.indexOf(f) * 9 + 4;
    const cores = M.FACES.split('');
    const out = new Array(54).fill(null);
    for (const f of cores) out[centro(f)] = f; // o centro de cada face é a cor da face (pela ordem da leitura)
    for (let i = 0; i < 54; i++) if (travados[i] && i % 9 !== 4) out[i] = travados[i];
    let am = amostras.slice();
    let ancora = {};
    // começo: centros como referência (menos o branco, que costuma ter logotipo)
    for (const f of cores) ancora[f] = f === 'D' || !am[centro(f)] ? TIPICO[f] : lab(am[centro(f)]);
    for (let volta = 0; volta < 3; volta++) {
      const livres = [];
      for (let i = 0; i < 54; i++) if (out[i] === null || (!travados[i] && i % 9 !== 4)) livres.push(i);
      // vagas de cada cor: 9 menos o que já está fixo
      const fixo = {};
      for (let i = 0; i < 54; i++) if (travados[i] || i % 9 === 4) { const c = out[i]; fixo[c] = (fixo[c] || 0) + 1; }
      const vagas = [];
      for (const c of cores) for (let k = 0; k < Math.max(0, 9 - (fixo[c] || 0)); k++) vagas.push(c);
      const labs = livres.map((i) => (am[i] ? lab(am[i]) : [50, 0, 0]));
      const n = Math.max(livres.length, vagas.length);
      const C = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => (a < livres.length && b < vagas.length ? dist(labs[a], ancora[vagas[b]]) : 0)));
      const r = hungaro(C);
      livres.forEach((i, a) => { out[i] = r[a] < vagas.length ? vagas[r[a]] : classificarFace([am[i] || [128, 128, 128]], ancora)[0]; });
      // corrige a luz pelo branco e recalcula as referências com a média de cada cor
      const brancos = [];
      for (let i = 0; i < 54; i++) if (out[i] === 'D' && i % 9 !== 4 && amostras[i]) brancos.push(amostras[i]);
      am = balanco(amostras, brancos);
      ancora = {};
      for (const c of cores) {
        const xs = [];
        for (let i = 0; i < 54; i++) if (out[i] === c && am[i] && !(c === 'D' && i % 9 === 4)) xs.push(lab(am[i]));
        ancora[c] = xs.length ? [0, 1, 2].map((j) => xs.reduce((s, x) => s + x[j], 0) / xs.length) : TIPICO[c];
      }
    }
    return out;
  }

  // gira os 9 quadradinhos de uma face (quando o cubo foi mostrado de lado)
  const GIRA = [6, 3, 0, 7, 4, 1, 8, 5, 2];
  function girarFace(s, f, vezes) {
    let t = s.slice();
    const b = M.FACES.indexOf(f) * 9;
    for (let v = 0; v < vezes; v++) { const u = t.slice(); for (let k = 0; k < 9; k++) u[b + k] = t[b + GIRA[k]]; t = u; }
    return t;
  }
  // se o cubo não existe, tenta achar faces que foram mostradas giradas (o menor número de faces)
  function consertarGiros(s) {
    if (!M.validar(s).length) return { s, giradas: [] };
    const faces = M.FACES.split('');
    let melhor = null;
    const tenta = (idx, t, giradas) => {
      if (melhor && giradas.length >= melhor.giradas.length) return;
      if (idx === faces.length) { if (giradas.length && !M.validar(t).length) melhor = { s: t, giradas: giradas.slice() }; return; }
      for (let v = 0; v < 4; v++) {
        const u = v ? girarFace(t, faces[idx], v) : t;
        if (v) giradas.push(faces[idx]);
        tenta(idx + 1, u, giradas);
        if (v) giradas.pop();
      }
    };
    tenta(0, s, []);
    return melhor || { s, giradas: null };
  }

  const Cores = { ORDEM, lab, dist, TIPICO, classificarFace, classificarCubo, hungaro, girarFace, consertarGiros, balanco };
  if (typeof module !== 'undefined' && module.exports) { module.exports = Cores; return; }
  root.Cores = Cores;

  // ---------------- câmera (navegador) ----------------
  const Camera = {
    suportada: () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && root.isSecureContext !== false,
    stream: null,
    async abrir(video) {
      Camera.fechar();
      const pedidos = [
        { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
        { video: true, audio: false },
      ];
      let erro = null;
      for (const p of pedidos) {
        try { Camera.stream = await navigator.mediaDevices.getUserMedia(p); break; } catch (e) { erro = e; }
      }
      if (!Camera.stream) throw erro || new Error('sem câmera');
      video.setAttribute('playsinline', '');
      video.muted = true;
      video.srcObject = Camera.stream;
      await video.play().catch(() => {});
      await new Promise((res) => { if (video.videoWidth) res(); else video.onloadedmetadata = () => res(); setTimeout(res, 2500); });
      return Camera.stream;
    },
    fechar() {
      if (Camera.stream) Camera.stream.getTracks().forEach((t) => t.stop());
      Camera.stream = null;
    },
    // lê os 9 quadradinhos que aparecem dentro da grade (quadro: elemento da grade, sobre o vídeo)
    ler(video, quadro, cv) {
      const vw = video.videoWidth, vh = video.videoHeight;
      if (!vw || !vh) return null;
      const rv = video.getBoundingClientRect(), rq = quadro.getBoundingClientRect();
      const esc = Math.max(rv.width / vw, rv.height / vh);
      const ox = (rv.width - vw * esc) / 2, oy = (rv.height - vh * esc) / 2;
      const sx = (rq.left - rv.left - ox) / esc, sy = (rq.top - rv.top - oy) / esc, lado = rq.width / esc;
      const T = 150;
      cv.width = T; cv.height = T;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(video, sx, sy, lado, lado, 0, 0, T, T);
      const img = g.getImageData(0, 0, T, T).data;
      const cel = T / 3, out = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const x0 = Math.round(c * cel + cel * 0.28), x1 = Math.round(c * cel + cel * 0.72), y0 = Math.round(r * cel + cel * 0.28), y1 = Math.round(r * cel + cel * 0.72);
        const R = [], G = [], B = [];
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const k = (y * T + x) * 4; R.push(img[k]); G.push(img[k + 1]); B.push(img[k + 2]); }
        const med = (a) => { a.sort((p, q) => p - q); return a[a.length >> 1]; };
        out.push([med(R), med(G), med(B)]);
      }
      return out;
    },
  };
  root.Camera = Camera;
})(typeof self !== 'undefined' ? self : this);
