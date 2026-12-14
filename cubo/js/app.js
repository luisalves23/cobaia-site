/* Cubo mágico: o app (Trilha, Resolver, Treino). Tema branco. */
(function () {
  'use strict';
  const M = window.Modelo, P = window.Professor, C = window.Cores, CAM = window.Camera, LI = window.Licoes;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('cubo2.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('cubo2.' + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem('cubo2.' + k); } catch (e) {} },
  };
  const HEX = { U: '#FFD500', R: '#FF6A00', F: '#00A05A', D: '#FFFFFF', L: '#D7192D', B: '#0052C4' };
  const CORES = ['U', 'F', 'R', 'D', 'L', 'B'];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------------- ícones ----------------
  const svg = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICO = {
    trilha: svg('<path d="M4 19c4 0 4-6 8-6s4 6 8 6"/><circle cx="5" cy="7" r="2"/><circle cx="19" cy="5" r="2"/><path d="M5 9v3M19 7v3"/>'),
    resolver: svg('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><rect x="8" y="8" width="8" height="8" rx="1.5"/><path d="M8 12h8M12 8v8"/>'),
    treino: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6M12 2v3"/>'),
    voltar: svg('<path d="M15 18l-6-6 6-6"/>', 2.4),
    seta: svg('<path d="M9 18l6-6-6-6"/>', 2.4),
    fechar: svg('<path d="M18 6L6 18M6 6l12 12"/>', 2.4),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6),
    camera: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    pincel: svg('<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/>'),
    vista: svg('<path d="M3 12a9 9 0 0 1 15.5-6.2M21 12a9 9 0 0 1-15.5 6.2"/><path d="M18 2v4h-4M6 22v-4h4"/>'),
    play: svg('<path d="M7 5l12 7-12 7z"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
    alerta: svg('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>'),
    dica: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>'),
    peca: svg('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'),
    raio: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
    camadas: svg('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
    alvo: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>'),
    embaralhar: svg('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'),
    lixo: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    trofeu: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>'),
    instalar: svg('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
    livro: svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>'),
  };
  // desenho do giro: a face da frente, a camada que gira em branco e a seta em vermelho
  function iconeGiro(m) {
    const f = m[0], t = M.turns(m), inv = t === 3;
    const cel = (r, c, on, tr) => `<rect x="${3 + c * 9.6}" y="${3 + r * 9.6}" width="8.2" height="8.2" rx="1.8" fill="${on ? '#fff' : 'none'}" stroke="rgba(255,255,255,${on ? 0 : 0.35})" stroke-width="1.2" ${tr ? 'stroke-dasharray="2 1.6"' : ''}/>`;
    let q = '', seta = '';
    const on = (r, c) => ({ R: c === 2, L: c === 0, U: r === 0, D: r === 2, F: true, y: true, B: r === 0 }[f]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) q += cel(r, c, on(r, c), f === 'B' && r === 0);
    const ar = (x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 4.6; const p1 = [x1 - h * Math.cos(a - 0.5), y1 - h * Math.sin(a - 0.5)], p2 = [x1 - h * Math.cos(a + 0.5), y1 - h * Math.sin(a + 0.5)]; return `<path d="M${x0} ${y0}L${x1} ${y1}M${p1}L${x1} ${y1}L${p2}" stroke="#FF2D2D" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };
    if (f === 'R') seta = inv ? ar(26.4, 4, 26.4, 28) : ar(26.4, 28, 26.4, 4);
    else if (f === 'L') seta = inv ? ar(7.4, 28, 7.4, 4) : ar(7.4, 4, 7.4, 28);
    else if (f === 'U' || f === 'B') seta = inv ? ar(4, 7.4, 28, 7.4) : ar(28, 7.4, 4, 7.4);
    else if (f === 'D') seta = inv ? ar(28, 26.4, 4, 26.4) : ar(4, 26.4, 28, 26.4);
    else if (f === 'y') seta = inv ? ar(4, 17, 28, 17) : ar(28, 17, 4, 17);
    else if (f === 'F') {
      const d = inv ? 'M24 9 A9.5 9.5 0 1 0 25 22' : 'M10 9 A9.5 9.5 0 1 1 9 22';
      const ponta = inv ? 'M20.5 24.5L25 22L25.6 26.8' : 'M13.5 24.5L9 22L8.4 26.8';
      seta = `<path d="${d}" stroke="#FF2D2D" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${ponta}" stroke="#FF2D2D" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    const dois = t === 2 ? '<circle cx="28" cy="28" r="6" fill="#FF2D2D"/><text x="28" y="31.2" font-size="8.5" font-weight="800" text-anchor="middle" fill="#fff" font-family="Archivo,sans-serif">2</text>' : '';
    return `<svg viewBox="0 0 34 34" aria-hidden="true">${q}${seta}${dois}</svg>`;
  }
  // nomes curtos para botões e embaralhamento
  const CURTO = { R: 'Direita ↑', "R'": 'Direita ↓', L: 'Esquerda ↓', "L'": 'Esquerda ↑', U: 'Topo ←', "U'": 'Topo →', D: 'Base →', "D'": 'Base ←', F: 'Frente ↻', "F'": 'Frente ↺', B: 'Trás ←', "B'": 'Trás →', y: 'Cubo ←', "y'": 'Cubo →' };
  const curto = (m) => (m.endsWith('2') ? (CURTO[m[0]] || m) + ' 2×' : CURTO[m] || m);
  // cores no texto: um quadradinho da cor antes do nome
  const COR_PAL = /(^|[^\p{L}])(amarel[oa]s?|laranjas?|verdes?|branc[oa]s?|vermelh[oa]s?|azu(?:l|is))(?!\p{L})/giu;
  const corDaPalavra = (w) => { w = w.toLowerCase(); return w.startsWith('amarel') ? 'U' : w.startsWith('laranj') ? 'R' : w.startsWith('verd') ? 'F' : w.startsWith('branc') ? 'D' : w.startsWith('vermelh') ? 'L' : 'B'; };
  function cores(t) {
    return esc(t).replace(COR_PAL, (x, a, w) => `${a}<span class="cores-txt" style="background:${HEX[corDaPalavra(w)]}"></span>${w}`);
  }

  // ---------------- avisos curtos ----------------
  let toastT = 0;
  function toast(msg, ms = 2600) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), ms);
  }

  // ---------------- cubo 3D (ou a planificação, se o 3D não abrir) ----------------
  const V = window.Cubo3D && window.Cubo3D.ok ? window.Cubo3D : semTresD();
  function semTresD() {
    const el = document.createElement('div');
    el.className = 'sem3d';
    let estado = M.solved(), foco = null, aoTocar = null;
    const desenhar = () => {
      el.innerHTML = '';
      el.appendChild(rede(estado, { foco, aoTocar: aoTocar ? (i) => aoTocar(i) : null, q: 22 }));
    };
    desenhar();
    return {
      el, ok: false,
      get estado() { return estado.slice(); }, get ocupado() { return false; },
      definir(s) { estado = s.slice(); desenhar(); },
      tocar(g) { estado = M.apply(estado, g); desenhar(); return Promise.resolve(estado); },
      parar() {}, seta() {}, kick() {}, medir() {}, vista() {}, velocidade() {},
      destacar(f) { foco = f && f.length ? f : null; desenhar(); },
      aoTocar(fn) { aoTocar = fn; desenhar(); },
      montar(slot) { if (el.parentNode !== slot) slot.appendChild(el); },
    };
  }
  // palco com o cubo; botões em cima opcionais
  function palco(o = {}) {
    const p = document.createElement('div');
    p.className = 'palco';
    p.innerHTML = `<div class="sobre tr"><button class="ico" data-acao="vista" aria-label="Voltar o cubo para a posição normal" title="Voltar a vista">${ICO.vista}</button></div>${o.dica ? `<div class="dica-toque">${esc(o.dica)}</div>` : ''}`;
    p.querySelector('[data-acao=vista]').onclick = () => V.vista('cima');
    V.montar(p);
    return p;
  }
  // planificação: U em cima, L F R B no meio, D embaixo
  function rede(s, o = {}) {
    const r = document.createElement('div');
    r.className = 'rede' + (o.mini ? ' mini' : '') + (o.grade ? ' grade' : '');
    if (o.q) r.style.setProperty('--q', o.q + 'px');
    for (const f of o.grade ? 'UFRLBD' : 'ULFRBD') {
      const face = document.createElement('div');
      face.className = 'face';
      face.dataset.f = f;
      if (o.grade) {
        const fig = document.createElement('figure');
        fig.innerHTML = `<figcaption>${esc({ U: 'Topo', F: 'Frente', R: 'Direita', L: 'Esquerda', B: 'Trás', D: 'Base' }[f])} <span>(${esc(M.corNome(f))})</span></figcaption>`;
        fig.prepend(face);
        r.appendChild(fig);
      }
      const b = M.FACES.indexOf(f) * 9;
      for (let k = 0; k < 9; k++) {
        const i = b + k;
        const q = document.createElement(o.aoTocar ? 'button' : 'span');
        q.className = 'q' + (k === 4 && o.editavel ? ' centro' : '') + (o.marcados && o.marcados.has(i) ? ' mal' : '');
        const c = s[i];
        let cor = c && HEX[c] ? HEX[c] : '#9a9da5';
        if (o.foco && k !== 4 && !o.foco.includes(M.keyAt(s, M.POS_OF[i]))) cor = mistura(cor, '#e4e5e9', 0.78);
        q.style.background = cor;
        if (o.aoTocar) {
          q.type = 'button';
          q.dataset.i = i;
          q.setAttribute('aria-label', `${M.FACE_NOME[f]}, quadradinho ${k + 1}: ${c ? M.corNome(c) : 'sem cor'}`);
          q.onclick = () => o.aoTocar(i);
        }
        face.appendChild(q);
      }
      if (!o.grade) r.appendChild(face);
    }
    return r;
  }
  function mistura(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
    const x = ch(pa), y = ch(pb);
    return '#' + x.map((v, j) => Math.round(v + (y[j] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  // ---------------- navegação ----------------
  const main = $('#main');
  let saida = null; // limpeza da tela atual
  function mostrar(html, aba) {
    if (saida) { try { saida(); } catch (e) {} saida = null; }
    V.parar(); V.seta(null); V.destacar(null); V.aoTocar(null);
    main.innerHTML = '';
    const v = document.createElement('section');
    v.className = 'view';
    if (typeof html === 'string') v.innerHTML = html; else v.appendChild(html);
    main.appendChild(v);
    $$('.abas button').forEach((b) => b.setAttribute('aria-current', b.dataset.aba === aba ? 'page' : 'false'));
    $('.abas').hidden = aba === null;
    window.scrollTo({ top: 0 });
    vidro();
    return v;
  }
  function ir(h) { if (location.hash === h) rota(); else location.hash = h; }
  function rota() {
    const h = (location.hash || '#trilha').slice(1);
    const [a, b] = h.split('/');
    if (a === 'licao' && b) return telaLicao(b, 0);
    if (a === 'resolver') return telaResolver();
    if (a === 'treino') return telaTreino(b || store.get('treinoAba', 'cronometro'));
    if (a === 'guia') return retomarGuia() || telaResolver();
    return telaTrilha();
  }
  window.addEventListener('hashchange', rota);
  $$('.abas button').forEach((b) => (b.onclick = () => ir('#' + b.dataset.aba)));

  // ================= TRILHA =================
  const progresso = store.get('licoes', {});
  const feita = (id) => !!progresso[id];
  function proxima() { return LI.LICOES.find((l) => !feita(l.id)) || null; }
  function telaTrilha() {
    const total = LI.LICOES.length, n = LI.LICOES.filter((l) => feita(l.id)).length;
    const px = proxima();
    const pct = Math.round((100 * n) / total);
    let html = `<div class="heroi glass lente">
      <div><span class="rot">Método das camadas</span><h1>Monte o cubo mágico do zero</h1>
      <p>${total} lições curtas. Cada giro explicado pelas cores, do jeito que você segura o cubo na mão.</p></div>
      <div class="anel" style="--p:${pct}" aria-label="${n} de ${total} lições feitas"><div><span><b>${n}</b><small>de ${total}</small></span></div></div>
      ${px ? `<button class="btn lg" data-licao="${px.id}">${n ? 'Continuar' : 'Começar'}: ${esc(px.titulo)} ${ICO.seta}</button>` : `<button class="btn lg" data-ir="#resolver">Trilha completa! Resolver o meu cubo ${ICO.seta}</button>`}
    </div>
    <button class="meta glass" data-ir="#resolver" style="margin-top:12px"><span class="bola">${iconeGiro('R')}</span><span><b>Tem um cubo embaralhado na mão?</b><small>Mostre para a câmera e eu ensino a montar, giro a giro.</small></span><span class="ok">${ICO.seta}</span></button>`;
    for (const mod of LI.MODULOS) {
      const ls = LI.LICOES.filter((l) => l.mod === mod.id);
      const nf = ls.filter((l) => feita(l.id)).length;
      html += `<div class="modulo"><header><span class="num">${esc(mod.num)}</span><h2>${esc(mod.titulo)}</h2><span class="prog chip ${nf === ls.length ? 'ok' : ''}">${nf}/${ls.length}</span></header><div class="licoes">`;
      for (const l of ls) {
        const i = LI.LICOES.indexOf(l) + 1;
        const cls = feita(l.id) ? 'feita' : px && px.id === l.id ? 'prox' : '';
        html += `<button class="licao-it glass ${cls}" data-licao="${l.id}"><span class="n">${feita(l.id) ? ICO.check.replace('stroke-width="2.6"', 'stroke-width="3" width="18" height="18"') : i}</span><span><b>${esc(l.titulo)}</b><small>${esc(l.resumo)}</small></span><span class="seta">${ICO.seta}</span></button>`;
      }
      html += '</div></div>';
    }
    const v = mostrar(html, 'trilha');
    v.onclick = (e) => {
      const b = e.target.closest('[data-licao],[data-ir]');
      if (!b) return;
      if (b.dataset.licao) ir('#licao/' + b.dataset.licao);
      else ir(b.dataset.ir);
    };
  }

  // ================= RESOLVER =================
  const STATUS = ['ainda sem nenhuma etapa pronta', 'cruz branca pronta', 'camada 1 pronta', 'camadas 1 e 2 prontas', 'cruz amarela pronta', 'arestas amarelas no lugar', 'cantos amarelos no lugar', 'resolvido!'];
  function statusDe(s) { return STATUS[P.etapaAtual(s)]; }
  const METAS = [
    { id: 'camada1', titulo: 'Camada 1', desc: 'A cruz branca e os quatro cantos brancos.', ico: 'U' },
    { id: 'camada2', titulo: 'Camada 2', desc: 'As quatro arestas do meio. Se a camada 1 não estiver pronta, ela vem antes.', ico: 'E' },
    { id: 'camada3', titulo: 'Camada 3', desc: 'O amarelo, que termina o cubo. Precisa das camadas 1 e 2 prontas.', ico: 'D' },
    { id: 'tudo', titulo: 'Cubo inteiro', desc: 'Do jeito que está até montado, etapa por etapa.', ico: 'F' },
    { id: 'peca', titulo: 'Uma peça', desc: 'Toque numa peça: ela fica em destaque em todos os giros até chegar no lugar.', ico: 'peca' },
    { id: 'rapida', titulo: 'Solução rápida', desc: 'Uns 20 giros achados pelo computador. Não segue as etapas das lições.', ico: 'raio' },
  ];
  const NOME_META = { margarida: 'Margarida', cruz: 'Cruz branca', camada1: 'Camada 1', camada2: 'Camada 2', camada3: 'Camada 3', tudo: 'Cubo inteiro', peca: 'Uma peça', rapida: 'Solução rápida' };
  function iconeMeta(x) {
    if (x === 'peca') return ICO.peca.replace('stroke="currentColor"', 'stroke="#fff"');
    if (x === 'raio') return ICO.raio.replace('stroke="currentColor"', 'stroke="#fff"');
    const linha = { U: 2, E: 1, D: 0, F: -1 }[x];
    let q = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const on = linha < 0 || r === linha;
      const fill = on ? (x === 'U' ? '#fff' : x === 'E' ? '#00A05A' : x === 'D' ? '#FFD500' : ['#FFD500', '#00A05A', '#FF6A00', '#fff', '#D7192D', '#0052C4', '#00A05A', '#FFD500', '#0052C4'][r * 3 + c]) : 'none';
      q += `<rect x="${2 + c * 10}" y="${2 + r * 10}" width="8.6" height="8.6" rx="2" fill="${fill}" stroke="rgba(255,255,255,${on ? 0 : 0.3})" stroke-width="1.2"/>`;
    }
    return `<svg viewBox="0 0 32 32" aria-hidden="true">${q}</svg>`;
  }
  function telaResolver() {
    const s = store.get('meuCubo', null);
    const sess = store.get('guia', null);
    const e = s ? P.etapaAtual(s) : -1;
    let html = `<div class="cartao glass lente"><span class="rot">Resolver</span><h1 style="font-size:clamp(26px,6.6vw,36px);margin-top:6px">Resolva o seu cubo</h1>
      <p class="mut" style="margin-top:8px">Mostre o cubo para a câmera, escolha até onde quer ir e siga giro a giro. Segure sempre com o <b style="color:var(--ink)">amarelo em cima</b> e o <b style="color:var(--ink)">verde de frente</b>.</p></div>`;
    if (sess && sess.passos > 0) {
      html += `<button class="meta glass" data-acao="retomar" style="margin-top:12px"><span class="bola">${ICO.play.replace('stroke="currentColor"', 'stroke="#fff"')}</span><span><b>Continuar de onde parou</b><small>${esc(sess.titulo)}: passo ${sess.i + 1} de ${sess.passos}</small></span><span class="ok">${ICO.seta}</span></button>`;
    }
    html += `<div class="cartao glass" style="margin-top:12px">`;
    if (!s) {
      html += `<div class="leitura"><span class="bola" style="width:52px;height:52px;border-radius:16px;background:#141416;display:grid;place-items:center;color:#fff">${ICO.camera}</span><div><b style="font-size:17px">Primeiro, leia o seu cubo</b><p class="mut" style="font-size:14.5px;margin-top:2px">São 6 fotos, uma de cada face. Leva menos de um minuto.</p></div>
        <div class="btns"><button class="btn" data-acao="camera">${ICO.camera} Ler com a câmera</button><button class="btn sec" data-acao="pintar">${ICO.pincel} Pintar à mão</button></div></div>`;
    } else {
      html += `<div class="leitura"><div class="rede-slot"></div><div><span class="rot">Seu cubo</span><b style="display:block;font-size:17px;margin-top:2px">${esc(statusDe(s).replace(/^./, (c) => c.toUpperCase()))}</b><p class="mut" style="font-size:14px;margin-top:2px">Mexeu no cubo? Leia de novo antes de começar.</p></div>
        <div class="btns"><button class="btn sm" data-acao="camera">${ICO.camera} Ler de novo</button><button class="btn sm sec" data-acao="ajustar">${ICO.pincel} Ajustar cores</button></div></div>`;
    }
    html += `</div><div class="secao"><h2>Até onde?</h2></div><div class="metas">`;
    for (const m of METAS) {
      let pronto = false;
      if (s) pronto = (m.id === 'camada1' && e >= 2) || (m.id === 'camada2' && e >= 3) || ((m.id === 'camada3' || m.id === 'tudo' || m.id === 'rapida') && e >= 7);
      html += `<button class="meta glass" data-meta="${m.id}"><span class="bola">${iconeMeta(m.ico)}</span><span><b>${esc(m.titulo)}</b><small>${esc(m.desc)}</small></span><span class="ok">${pronto ? '<span class="chip ok">pronta</span>' : ICO.seta}</span></button>`;
    }
    html += '</div>';
    const v = mostrar(html, 'resolver');
    if (s) $('.rede-slot', v).appendChild(rede(s, { mini: true }));
    v.onclick = async (ev) => {
      const b = ev.target.closest('[data-acao],[data-meta]');
      if (!b) return;
      const a = b.dataset.acao;
      if (a === 'retomar') return retomarGuia();
      if (a === 'camera') { const t = await lerCubo(); if (t) { store.set('meuCubo', t); store.del('guia'); telaResolver(); } return; }
      if (a === 'pintar' || a === 'ajustar') { const t = await editarCubo(a === 'ajustar' ? s : null, { titulo: a === 'pintar' ? 'Pinte o seu cubo' : 'Ajuste as cores' }); if (t) { store.set('meuCubo', t); store.del('guia'); telaResolver(); } return; }
      const meta = b.dataset.meta;
      if (!meta) return;
      let cubo = s;
      if (!cubo) {
        cubo = await lerCubo();
        if (!cubo) return;
        store.set('meuCubo', cubo);
      }
      comecarMeta(meta, cubo);
    };
  }
  async function comecarMeta(meta, s, extra = {}) {
    if (M.isSolved(s)) { toast('Esse cubo já está montado. Embaralhe e leia de novo.'); return; }
    const e = P.etapaAtual(s);
    if (meta === 'camada3' && e < 3) {
      const ok = await perguntar('As camadas 1 e 2 ainda não estão prontas', 'A camada 3 só dá certo com as duas de baixo montadas. Quer que eu ensine tudo a partir de agora?', ['Fazer o cubo inteiro', 'Fazer só as camadas 1 e 2']);
      if (ok === 0) meta = 'tudo'; else if (ok === 1) meta = 'camada2'; else return;
    }
    if ((meta === 'camada1' && e >= 2) || (meta === 'camada2' && e >= 3)) { toast(`A ${NOME_META[meta].toLowerCase()} já está pronta no seu cubo.`); return; }
    if (meta === 'peca') return telaEscolherPeca(s, { real: true });
    if (meta === 'rapida') return solucaoRapida(s);
    const r = P.voltarFrente(P.planejar(s, meta === 'camada3' ? 'tudo' : meta));
    if (!r.ok) { toast('Não consegui planejar esse cubo. Confira as cores.'); return; }
    if (!r.passos.length) { toast(`${NOME_META[meta] || 'Essa etapa'} já está pronta no seu cubo.`); return; }
    abrirGuia(Object.assign({ titulo: NOME_META[meta], meta, estado: s, passos: r.passos, real: true }, extra));
  }
  // pergunta simples com botões (devolve o índice ou -1)
  function perguntar(titulo, texto, botoes) {
    return new Promise((res) => {
      const m = document.createElement('div');
      m.className = 'modal';
      m.innerHTML = `<div class="caixa glass lente" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><div class="cab"><h2>${esc(titulo)}</h2><button class="ico" data-i="-1" aria-label="Fechar">${ICO.fechar}</button></div><p style="color:var(--ink2)">${esc(texto)}</p><div style="display:grid;gap:8px;margin-top:16px">${botoes.map((b, i) => `<button class="btn ${i ? 'sec' : ''}" data-i="${i}">${esc(b)}</button>`).join('')}</div></div>`;
      document.body.appendChild(m);
      vidro();
      m.onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b && e.target !== m) return; m.remove(); res(b ? +b.dataset.i : -1); };
    });
  }

  // ---------------- uma peça ----------------
  function telaEscolherPeca(s, o) {
    let escolhida = null;
    const v = mostrar(`<div class="cab-linha" style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><button class="ico" data-acao="voltar" aria-label="Voltar">${ICO.voltar}</button><div><span class="rot">Uma peça</span><h2 style="font-size:21px">Qual peça você quer resolver?</h2></div></div>
      <div class="guia"><div class="slot-palco"></div><div>
      <div class="passo-c glass"><p class="exp" style="margin-top:0">Toque na peça no cubo (gire o cubo arrastando para ver os outros lados) ou escolha na lista.</p><div class="info-peca"></div></div>
      <div class="cartao glass" style="margin-top:12px"><span class="rot">Lista de peças</span><div class="lista-pecas"></div></div></div></div>`, o.real ? 'resolver' : 'treino');
    const pal = palco({ dica: 'Toque numa peça' });
    $('.slot-palco', v).appendChild(pal);
    V.definir(s); V.vista('cima');
    const grupos = [['Camada 1: arestas brancas', P.BRANCAS_A], ['Camada 1: cantos brancos', P.BRANCOS_C], ['Camada 2: arestas do meio', P.MEIO], ['Camada 3: arestas amarelas', P.AMARELAS_A], ['Camada 3: cantos amarelos', P.AMARELOS_C]];
    $('.lista-pecas', v).innerHTML = grupos.map(([t, ks]) => `<p class="mut" style="font-size:13px;margin-top:12px">${esc(t)}</p><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${ks.map((k) => `<button class="chip" data-peca="${k}" style="min-height:36px">${M.ordem(k).map((c) => `<span class="cores-txt" style="background:${HEX[c]}"></span>`).join('')}${M.pieceSolved(s, k) ? ' ✓' : ''}</button>`).join('')}</div>`).join('');
    const escolher = (k) => {
      escolhida = k;
      V.destacar([k], M.pieceSolved(s, k) ? null : [M.home(s, k)]);
      V.vista('auto');
      const pronta = M.pieceSolved(s, k);
      const amarela = P.grupo(k) === 'arestaAmarela' || P.grupo(k) === 'cantoAmarelo';
      $('.info-peca', v).innerHTML = `<h2 style="font-size:20px;margin-top:12px">${cores(M.nomePeca(k).replace(/^./, (c) => c.toUpperCase()))}</h2><p class="exp">${cores(P.descreverPeca(s, k))}</p>
        ${amarela && !pronta ? `<div class="nota">${ICO.info}<span>As peças amarelas só ficam certas junto com as outras da camada 3. ${P.camada2Ok(s) ? 'O caminho passa pelas etapas da camada 3, com esta peça em destaque.' : 'Primeiro vêm as camadas 1 e 2; esta peça fica em destaque o tempo todo.'}</span></div>` : ''}
        ${pronta ? '' : `<button class="btn bloco" data-acao="resolver-peca" style="margin-top:14px">${ICO.alvo} Resolver esta peça</button>`}`;
      $$('[data-peca]', v).forEach((b) => b.style.boxShadow = b.dataset.peca === k ? 'inset 0 0 0 2px var(--ink)' : '');
    };
    V.aoTocar((i) => { const k = P.pecaDoAdesivo(V.estado, i); if (k) escolher(k); else toast('Os centros não mudam de lugar. Toque numa aresta ou num canto.'); });
    v.onclick = (e) => {
      const b = e.target.closest('[data-acao],[data-peca]');
      if (!b) return;
      if (b.dataset.peca) return escolher(b.dataset.peca);
      if (b.dataset.acao === 'voltar') return o.voltar ? o.voltar() : ir('#resolver');
      if (b.dataset.acao === 'resolver-peca' && escolhida) {
        const r = o.real ? P.voltarFrente(P.planejarPeca(s, escolhida)) : P.planejarPeca(s, escolhida);
        if (!r.ok || !r.passos.length) { toast('Não achei um caminho para essa peça. Confira as cores do cubo.'); return; }
        abrirGuia({ titulo: 'Resolver ' + M.nomePeca(escolhida), meta: 'peca', peca: escolhida, estado: s, passos: r.passos, real: o.real, aoFim: o.aoFim, voltar: o.voltar });
      }
    };
  }

  // ---------------- solução rápida (Kociemba, em segundo plano) ----------------
  const Rapida = (() => {
    let w = null, pronto = null, n = 0;
    const espera = {};
    function iniciar() {
      if (pronto) return pronto;
      pronto = new Promise((res, rej) => {
        try {
          w = new Worker('solver-worker.js');
          w.onmessage = (e) => { const d = e.data; if (d.cmd === 'ready') res(); else if (espera[d.id]) { espera[d.id](d); delete espera[d.id]; } };
          w.onerror = () => rej(new Error('worker'));
          w.postMessage({ cmd: 'init' });
        } catch (e) { rej(e); }
      });
      return pronto;
    }
    async function resolver(s) {
      const mapa = {};
      M.FACES.split('').forEach((f, k) => (mapa[s[k * 9 + 4]] = f));
      const str = s.map((c) => mapa[c]).join('');
      await iniciar();
      return new Promise((res) => { const id = ++n; espera[id] = res; w.postMessage({ cmd: 'solve', id, str }); });
    }
    return { resolver };
  })();
  async function solucaoRapida(s) {
    toast('Calculando o caminho mais curto…', 8000);
    let r;
    try { r = await Rapida.resolver(s); } catch (e) { r = { error: 'falhou' }; }
    $('#toast') && ($('#toast').hidden = true);
    if (!r || r.error) { toast('Não deu para calcular. Confira as cores do cubo.'); return; }
    const giros = M.parse(r.sol);
    if (!giros.length) { toast('Esse cubo já está montado.'); return; }
    const passos = [];
    for (let j = 0; j < giros.length; j += 5) {
      const parte = giros.slice(j, j + 5);
      let t = M.apply(s, giros.slice(0, j));
      const ini = t.slice();
      const gs = parte.map((m) => { t = M.apply(t, [m]); return { m, nome: M.nomeGiro(m), como: M.comoGiro(m), porque: 'Parte do caminho mais curto que o computador achou. Esse caminho não segue as etapas das lições: siga um giro de cada vez.' }; });
      passos.push({ etapa: 'rapida', titulo: `Giros ${j + 1} a ${j + parte.length} de ${giros.length}`, explica: `A solução rápida tem ${giros.length} giros. Ela não ensina as etapas, mas mostra que o cubo sempre se resolve com poucos giros.`, foco: [], destino: null, giros: gs, inicio: ini, fim: t.slice(), depois: j + 5 >= giros.length ? 'Cubo resolvido!' : `Feito: ${j + parte.length} de ${giros.length} giros.` });
    }
    abrirGuia({ titulo: 'Solução rápida', meta: 'rapida', estado: s, passos, real: true });
  }

  // ================= GUIA (passo a passo) =================
  let G = null;
  function abrirGuia(o) {
    G = Object.assign({ i: 0, j: 0, voltarPara: location.hash || '#resolver' }, o);
    G.estado0 = o.estado.slice();
    G.s = o.estado.slice();
    if (o.real) salvarGuia();
    telaGuia();
  }
  function salvarGuia() {
    if (!G || !G.real) return;
    store.set('guia', { titulo: G.titulo, meta: G.meta, peca: G.peca || null, estado0: G.estado0, i: G.i, j: G.j, passos: G.passos.length });
  }
  function retomarGuia() {
    const x = store.get('guia', null);
    if (!x || !x.estado0) return false;
    let r;
    if (x.meta === 'peca') r = P.voltarFrente(P.planejarPeca(x.estado0, x.peca));
    else if (x.meta === 'rapida') { store.del('guia'); return false; }
    else r = P.voltarFrente(P.planejar(x.estado0, x.meta === 'camada3' ? 'tudo' : x.meta));
    if (!r || !r.passos.length) { store.del('guia'); return false; }
    G = { titulo: x.titulo, meta: x.meta, peca: x.peca, estado: x.estado0, estado0: x.estado0, passos: r.passos, real: true, i: Math.min(x.i, r.passos.length - 1), j: 0, voltarPara: '#resolver' };
    G.s = G.passos[G.i].inicio.slice();
    const jj = Math.min(x.j, G.passos[G.i].giros.length);
    G.s = M.apply(G.s, G.passos[G.i].giros.slice(0, jj).map((g) => g.m));
    G.j = jj;
    telaGuia();
    return true;
  }
  const nomeEtapa = (e) => P.NOME_ETAPA[e] || { rapida: 'Solução rápida', licao: 'Lição' }[e] || 'Passo';
  function etapasDoPlano(passos) {
    const vistas = [];
    for (const p of passos) { const n = nomeEtapa(p.etapa); if (!vistas.includes(n)) vistas.push(n); }
    return vistas;
  }
  function telaGuia() {
    const v = mostrar(`<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><button class="ico" data-acao="sair" aria-label="Sair do passo a passo">${ICO.voltar}</button><div style="flex:1"><span class="rot">${esc(G.real ? 'No seu cubo' : 'No cubo da tela')}</span><h2 style="font-size:19px">${cores(G.titulo)}</h2></div><span class="chip mono contador"></span></div>
      <div class="etapas"></div><div class="barra" style="margin:10px 0 12px"><i></i></div>
      <div class="guia"><div class="slot-palco"></div><div class="lado"></div></div><div class="acoes-guia"></div>`, null);
    const pal = palco({});
    pal.classList.add('compacto');
    $('.slot-palco', v).appendChild(pal);
    V.definir(G.s);
    v.querySelector('[data-acao=sair]').onclick = () => sairGuia();
    desenharGuia(true);
  }
  function sairGuia() {
    const volta = G && G.voltar;
    G = null;
    if (volta) volta(); else ir('#resolver');
  }
  function desenharGuia(novoPasso) {
    const v = main.querySelector('.view');
    if (!G || !v) return;
    const p = G.passos[G.i];
    const n = p.giros.length;
    const total = G.passos.reduce((a, x) => a + x.giros.length, 0);
    const feitos = G.passos.slice(0, G.i).reduce((a, x) => a + x.giros.length, 0) + G.j;
    $('.contador', v).textContent = `passo ${G.i + 1}/${G.passos.length}`;
    $('.barra i', v).style.width = `${total ? (100 * feitos) / total : 100}%`;
    const nomes = etapasDoPlano(G.passos), agora = nomeEtapa(p.etapa);
    const ia = nomes.indexOf(agora);
    $('.etapas', v).innerHTML = nomes.length > 1 ? nomes.map((x, k) => `<span class="${k < ia ? 'feita' : k === ia ? 'agora' : ''}">${k < ia ? '✓ ' : ''}${esc(x)}</span>`).join('') : '';
    // destaque: a peça do passo e o lugar dela
    const foco = (p.foco || []).slice();
    if (G.peca && !foco.includes(G.peca)) foco.unshift(G.peca);
    const d = p.destino && !M.pieceSolved(G.s, p.destino) ? [M.home(G.s, p.destino)] : null;
    V.destacar(foco, d);
    if (novoPasso) V.vista(foco.length && foco.length <= 2 ? 'auto' : 'cima');
    const lado = $('.lado', v), acoes = $('.acoes-guia', v);
    if (G.j < n) {
      const g = p.giros[G.j];
      V.seta(g.m);
      const repTxt = g.reps > 1 ? `<span class="chip">${g.rep}ª de ${g.reps} vezes <span class="rep">${Array.from({ length: g.reps }, (_, k) => `<i class="${k + 1 < g.rep ? 'f' : k + 1 === g.rep ? 'a' : ''}"></i>`).join('')}</span></span>` : '';
      const parteTxt = g.parte ? `<span class="chip">parte ${g.parte} de 2</span>` : '';
      const rotPasso = `${esc(agora)}${p.manobra ? ' · ' + esc(p.manobra.nome) + (p.manobra.vezes > 1 ? ` ×${p.manobra.vezes}` : '') : ''}`;
      const cartaoPasso = G.j === 0 ? `<div class="passo-c glass">
          <span class="rot">${rotPasso}</span>
          <h2>${cores(p.titulo)}</h2>
          <p class="exp">${cores(p.explica)}</p>
          ${p.aviso ? `<div class="aviso">${ICO.alerta}<span>${esc(p.aviso)}</span></div>` : ''}
        </div>` : '';
      lado.innerHTML = `${cartaoPasso}
        <div class="giro-c glass lente" aria-live="polite">
          <div class="topo-g"><span class="icone-giro">${iconeGiro(g.m)}</span><div style="flex:1"><span class="rot">Giro ${G.j + 1} de ${n}${G.j ? ' · ' + rotPasso : ''}</span><div class="nome">${esc(g.nome)}</div></div></div>
          ${repTxt || parteTxt ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">${repTxt}${parteTxt}</div>` : ''}
          <p class="como">${esc(g.como)}</p>
          <p class="porque">${cores(semNome(g.porque, g.nome))}</p>
          <div class="lista-giros">${p.giros.map((x, k) => `<span class="${k < G.j ? 'f' : k === G.j ? 'a' : ''}">${esc(curto(x.m))}</span>`).join('')}</div>
          ${G.j ? `<details class="passo-det"><summary>Passo: ${cores(p.titulo)}</summary><p class="exp">${cores(p.explica)}</p>${p.aviso ? `<div class="aviso">${ICO.alerta}<span>${esc(p.aviso)}</span></div>` : ''}</details>` : ''}
        </div>
        ${G.real ? `<p style="text-align:center;margin-top:14px"><button class="link" data-acao="diferente">Meu cubo ficou diferente da tela</button></p>` : ''}`;
      acoes.innerHTML = `<div class="ctrl glass"><button class="ico" data-acao="desfazer" aria-label="Voltar um giro" ${G.i === 0 && G.j === 0 ? 'disabled' : ''}>${ICO.voltar}</button><button class="btn lg" data-acao="fiz">${ICO.check} ${G.real ? 'Fiz este giro' : 'Fazer este giro'}</button>${G.demo ? `<button class="ico" data-acao="tudo" aria-label="Mostrar o resto do passo" title="Mostrar o resto do passo">${ICO.play}</button>` : ''}</div>`;
    } else {
      V.seta(null);
      const ultimo = G.i === G.passos.length - 1;
      const montado = ultimo && M.isSolved(G.s);
      if (montado) V.destacar(null);
      lado.innerHTML = `<div class="pronto-c glass lente"><div class="selo">${ICO.check}</div>
        ${ultimo ? `<h2>${esc(tituloFim())}</h2>${montado || !p.depois ? '' : `<p class="depois">${cores(p.depois)}</p>`}<p>${esc(fimTexto())}</p>` : `<p class="depois">${cores(p.depois || 'Pronto!')}</p><p>Próximo: ${cores(G.passos[G.i + 1].titulo)}</p>`}
        ${ultimo ? `<div style="display:grid;gap:8px;margin-top:16px">${botoesFim()}</div><p style="margin-top:12px"><button class="link" data-acao="desfazer">Voltar um giro</button></p>` : ''}</div>`;
      acoes.innerHTML = ultimo ? '' : `<div class="ctrl glass"><button class="ico" data-acao="desfazer" aria-label="Voltar um giro">${ICO.voltar}</button><button class="btn lg" data-acao="proximo">Próximo passo ${ICO.seta}</button></div>`;
      if (ultimo) terminouGuia();
    }
    vidro();
    lado.onclick = acoes.onclick = (e) => {
      const b = e.target.closest('[data-acao]');
      if (!b || b.disabled) return;
      acaoGuia(b.dataset.acao, b);
    };
  }
  // tira o nome do giro do começo da explicação (o nome já aparece grande logo acima)
  function semNome(t, nome) {
    if (t && nome && t.toLowerCase().startsWith(nome.toLowerCase() + ':')) { const r = t.slice(nome.length + 1).trim(); return r.charAt(0).toUpperCase() + r.slice(1); }
    return t;
  }
  function tituloFim() {
    if (G.meta === 'peca') return 'Peça no lugar!';
    if (M.isSolved(G.s)) return 'Cubo montado!';
    if (G.meta === 'camada1') return 'Camada 1 pronta!';
    if (G.meta === 'camada2') return 'Camada 2 pronta!';
    if (G.meta === 'cruz') return 'Cruz branca pronta!';
    if (G.meta === 'margarida') return 'Margarida pronta!';
    return 'Pronto!';
  }
  function fimTexto() {
    if (G.meta === 'peca') return `${M.nomePeca(G.peca).replace(/^./, (c) => c.toUpperCase())} está no lugar, e o que já estava pronto continua pronto.`;
    if (M.isSolved(G.s)) return 'O cubo está montado. Embaralhe e tente de novo: cada vez fica mais fácil.';
    if (G.meta === 'camada1') return 'A camada branca está pronta: a cruz e os quatro cantos.';
    if (G.meta === 'camada2') return 'As duas primeiras camadas estão prontas. Falta só o amarelo.';
    return 'Pronto.';
  }
  function botoesFim() {
    if (G.aoFim) return `<button class="btn lg" data-acao="aoFim">Continuar ${ICO.seta}</button>`;
    if (!G.real) return `<button class="btn lg" data-acao="sair">Voltar ${ICO.seta}</button>`;
    const prox = G.meta === 'camada1' ? 'camada2' : G.meta === 'camada2' ? 'camada3' : null;
    return `${prox ? `<button class="btn lg" data-acao="seguir" data-meta="${prox}">Continuar: ${NOME_META[prox]} ${ICO.seta}</button>` : ''}<button class="btn ${prox ? 'sec' : 'lg'}" data-acao="sair">Voltar ao Resolver</button>`;
  }
  function terminouGuia() {
    if (G.real) { store.set('meuCubo', G.s); store.del('guia'); }
    if (G.aoTerminar) G.aoTerminar(G.s);
  }
  let ocupadoGuia = false;
  async function acaoGuia(a, botao) {
    if (!G) return;
    const p = G.passos[G.i];
    if (a === 'fiz') {
      if (ocupadoGuia) return;
      ocupadoGuia = true;
      const g = p.giros[G.j];
      G.j++;
      G.s = M.apply(G.s, [g.m]);
      salvarGuia();
      const anima = V.tocar([g.m]);
      $$('.lado [data-acao], .acoes-guia [data-acao]').forEach((b) => (b.disabled = true));
      await anima;
      ocupadoGuia = false;
      desenharGuia(false);
    } else if (a === 'tudo') {
      if (ocupadoGuia) return;
      ocupadoGuia = true;
      while (G && G.j < p.giros.length && G.passos[G.i] === p) {
        const g = p.giros[G.j];
        G.j++;
        G.s = M.apply(G.s, [g.m]);
        desenharGuia(false);
        $$('.lado [data-acao], .acoes-guia [data-acao]').forEach((b) => (b.disabled = true));
        await V.tocar([g.m]);
        await sleep(650);
      }
      ocupadoGuia = false;
      desenharGuia(false);
    } else if (a === 'desfazer') {
      if (ocupadoGuia) return;
      if (G.j === 0) {
        if (G.i === 0) return;
        G.i--; G.j = G.passos[G.i].giros.length;
      }
      ocupadoGuia = true;
      const g = G.passos[G.i].giros[G.j - 1];
      G.j--;
      G.s = M.apply(G.s, [M.invMove(g.m)]);
      salvarGuia();
      await V.tocar([M.invMove(g.m)]);
      ocupadoGuia = false;
      desenharGuia(false);
    } else if (a === 'proximo') {
      G.i++; G.j = 0;
      salvarGuia();
      desenharGuia(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (a === 'sair') sairGuia();
    else if (a === 'aoFim') { const f = G.aoFim; const s = G.s; G = null; f(s); }
    else if (a === 'seguir') {
      const s = G.s;
      G = null;
      comecarMeta(botao.dataset.meta, s);
    } else if (a === 'diferente') {
      const r = await perguntar('Seu cubo ficou diferente?', 'Sem problema. Leia o cubo de novo do jeito que ele está agora e eu refaço o caminho a partir daí.', ['Ler com a câmera', 'Pintar à mão']);
      if (r < 0) return;
      const t = r === 0 ? await lerCubo() : await editarCubo(G.s, { titulo: 'Ajuste as cores' });
      if (!t) return;
      store.set('meuCubo', t);
      const meta = G.meta, peca = G.peca;
      G = null;
      if (meta === 'peca') {
        const rr = P.voltarFrente(P.planejarPeca(t, peca));
        if (rr.jaPronta || M.pieceSolved(t, peca)) { toast('Essa peça já está no lugar.'); return ir('#resolver'); }
        return abrirGuia({ titulo: 'Resolver ' + M.nomePeca(peca), meta, peca, estado: t, passos: rr.passos, real: true });
      }
      comecarMeta(meta, t);
    }
  }

  // ================= LER O CUBO PELA CÂMERA =================
  function lerCubo() {
    return new Promise((res) => {
      if (!CAM || !CAM.suportada()) { toast('Este navegador não abriu a câmera. Pinte à mão.'); return res(editarCubo(null, { titulo: 'Pinte o seu cubo' })); }
      const m = document.createElement('div');
      m.className = 'modal';
      m.innerHTML = `<div class="caixa glass lente" role="dialog" aria-modal="true" aria-label="Ler o cubo pela câmera">
        <div class="cab"><div><span class="rot passo-cam">Face 1 de 6</span><h2>Mostre a face para a câmera</h2></div><button class="ico" data-acao="fechar" aria-label="Fechar">${ICO.fechar}</button></div>
        <div class="instrucao glass"><div class="face-ico"><span class="b b1"></span><span class="c"></span><span class="b b2"></span></div><div><b class="inst-t"></b><small class="inst-s"></small></div></div>
        <div class="cam"><video playsinline muted></video><div class="grade">${'<i><b></b></i>'.repeat(9)}</div><div class="msg"></div></div>
        <div style="display:grid;grid-template-columns:auto 1fr;gap:10px;margin-top:12px"><button class="ico" data-acao="anterior" aria-label="Voltar uma face">${ICO.voltar}</button><button class="btn lg" data-acao="ler">${ICO.camera} Ler esta face</button></div>
        <div class="faces6">${'<button aria-label="face"></button>'.repeat(6)}</div>
        <p style="text-align:center;margin-top:12px"><button class="link" data-acao="pintar">Prefiro pintar à mão</button></p>
      </div>`;
      document.body.appendChild(m);
      vidro();
      const video = $('video', m), grade = $('.grade', m), cv = document.createElement('canvas');
      const amostras = new Array(54).fill(null);
      const lidas = new Array(6).fill(false);
      let face = 0, vivo = 0, fim = false;
      const ancoras = () => {
        const a = {};
        C.ORDEM.forEach((o, k) => { if (lidas[k] && o.cor !== 'D') a[o.cor] = C.lab(amostras[M.FACES.indexOf(o.face) * 9 + 4]); });
        return a;
      };
      const desenharFaces = () => {
        const bs = $$('.faces6 button', m);
        C.ORDEM.forEach((o, k) => {
          const b = bs[k];
          b.className = (lidas[k] ? 'lida' : '') + (k === face ? ' agora' : '');
          b.setAttribute('aria-label', `Face ${M.corNome(o.cor)}${lidas[k] ? ', lida' : ''}`);
          const base = M.FACES.indexOf(o.face) * 9;
          const cs = lidas[k] ? C.classificarFace(amostras.slice(base, base + 9), ancoras()) : null;
          b.innerHTML = Array.from({ length: 9 }, (_, q) => `<i style="background:${q === 4 ? HEX[o.cor] : cs ? HEX[cs[q]] : 'rgba(255,255,255,.55)'}"></i>`).join('');
        });
      };
      const desenharInstrucao = () => {
        const o = C.ORDEM[face];
        $('.passo-cam', m).textContent = `Face ${face + 1} de 6`;
        const [t, s] = o.como.split(': ');
        $('.inst-t', m).textContent = s ? s.replace(/^./, (c) => c.toUpperCase()) : t;
        $('.inst-s', m).textContent = s ? t + '.' : 'Deixe a face inteira dentro da grade, sem reflexo de luz.';
        $('.face-ico .c', m).style.background = HEX[o.cor];
        $('.face-ico .b1', m).style.background = o.cima ? HEX[o.cima] : 'transparent';
        $('.face-ico .b2', m).style.background = o.baixo ? HEX[o.baixo] : 'transparent';
        $('.face-ico .b1', m).style.boxShadow = o.cima === 'D' ? 'inset 0 0 0 1.5px rgba(12,12,12,.2)' : '';
        desenharFaces();
      };
      const sair = (val) => { if (fim) return; fim = true; clearInterval(vivo); CAM.fechar(); m.remove(); res(val); };
      const terminar = async () => {
        clearInterval(vivo); CAM.fechar();
        let s = C.classificarCubo(amostras);
        let aviso = '';
        if (M.validar(s).length) {
          const r = C.consertarGiros(s);
          if (r.giradas && r.giradas.length) { s = r.s; aviso = `A face ${M.listaE(r.giradas.map((f) => M.corNome(f)))} parecia girada na foto. Já ajustei.`; }
        }
        fim = true; m.remove();
        res(await editarCubo(s, { titulo: 'Confira as cores', aviso, daCamera: true }));
      };
      m.onclick = async (e) => {
        const b = e.target.closest('[data-acao], .faces6 button');
        if (!b) return;
        if (b.matches('.faces6 button')) { face = $$('.faces6 button', m).indexOf(b); desenharInstrucao(); return; }
        const a = b.dataset.acao;
        if (a === 'fechar') return sair(null);
        if (a === 'pintar') { fim = true; clearInterval(vivo); CAM.fechar(); m.remove(); return res(await editarCubo(null, { titulo: 'Pinte o seu cubo' })); }
        if (a === 'anterior') { face = Math.max(0, face - 1); desenharInstrucao(); return; }
        if (a === 'ler') {
          const x = CAM.ler(video, grade, cv);
          if (!x) { toast('A câmera ainda não abriu. Espere um instante.'); return; }
          const o = C.ORDEM[face];
          const base = M.FACES.indexOf(o.face) * 9;
          x.forEach((rgb, k) => (amostras[base + k] = rgb));
          lidas[face] = true;
          grade.animate([{ boxShadow: '0 0 0 999px rgba(255,255,255,.7)' }, { boxShadow: '0 0 0 999px rgba(12,12,12,.34)' }], { duration: 380 });
          if (lidas.every(Boolean)) return terminar();
          face = lidas.findIndex((l) => !l);
          desenharInstrucao();
        }
      };
      desenharInstrucao();
      CAM.abrir(video).then(() => {
        if (fim) { CAM.fechar(); return; }
        vivo = setInterval(() => {
          const x = CAM.ler(video, grade, cv);
          if (!x) return;
          const o = C.ORDEM[face];
          const cs = C.classificarFace(x, ancoras());
          $$('.grade b', m).forEach((el, k) => (el.style.background = HEX[k === 4 ? o.cor : cs[k]]));
          const centro = cs[4];
          $('.msg', m).textContent = o.cor !== 'D' && centro !== o.cor && centro !== 'D' ? `O centro parece ${M.corNome(centro)}. Mostre a face com o centro ${M.corNome(o.cor)}.` : '';
        }, 300);
      }).catch((err) => {
        const msg = err && err.name === 'NotAllowedError' ? 'A câmera foi bloqueada. Libere a câmera para este site nas configurações do navegador, ou pinte à mão.' : 'Não consegui abrir a câmera neste aparelho. Você pode pintar à mão.';
        $('.cam', m).insertAdjacentHTML('beforeend', `<div class="erro"><div>${ICO.camera.replace('<svg', '<svg width="40" height="40"')}<p style="margin-top:10px">${esc(msg)}</p><button class="btn verm" style="margin-top:14px" data-acao="pintar">${ICO.pincel} Pintar à mão</button></div></div>`);
        $('[data-acao=ler]', m).disabled = true;
      });
    });
  }

  // ================= PINTAR / AJUSTAR AS CORES =================
  function editarCubo(inicial, o = {}) {
    return new Promise((res) => {
      let s = inicial ? inicial.slice() : M.solved().map((c, i) => (i % 9 === 4 ? c : null));
      let pincel = store.get('pincel', 'U');
      const m = document.createElement('div');
      m.className = 'modal';
      m.innerHTML = `<div class="caixa glass lente" role="dialog" aria-modal="true" aria-label="${esc(o.titulo || 'Cores do cubo')}">
        <div class="cab"><div><span class="rot">${o.daCamera ? 'Leitura da câmera' : 'Cores do cubo'}</span><h2>${esc(o.titulo || 'Cores do cubo')}</h2></div><button class="ico" data-acao="fechar" aria-label="Fechar">${ICO.fechar}</button></div>
        <p class="mut" style="font-size:14.5px">${o.daCamera ? 'Compare com o seu cubo. Se algum quadradinho saiu errado, escolha a cor certa embaixo e toque nele.' : 'Escolha uma cor embaixo e toque nos quadradinhos. O centro de cada face já vem pintado: amarelo em cima, verde de frente.'}</p>
        ${o.aviso ? `<div class="nota">${ICO.info}<span>${esc(o.aviso)}</span></div>` : ''}
        <div class="rede-ed" style="margin:16px 0 8px;overflow-x:auto"></div>
        <p class="mut" style="text-align:center;font-size:12.5px">Cada face aparece como você vê de frente para ela, com o amarelo em cima. O topo aparece com o verde embaixo, e a base com o verde em cima.</p>
        <div class="paleta" style="margin:16px 0 26px"></div>
        <div class="msgs"></div>
        <div style="display:grid;gap:8px;margin-top:14px"><button class="btn lg" data-acao="usar">${ICO.check} Usar este cubo</button>
        ${o.daCamera ? `<button class="btn sec" data-acao="camera">${ICO.camera} Ler de novo pela câmera</button>` : ''}</div>
      </div>`;
      document.body.appendChild(m);
      vidro();
      const tam = () => Math.max(22, Math.min(40, Math.floor((Math.min(window.innerWidth, 560) - 56 - 2 * 14 - 3 * 14) / 9)));
      const desenhar = () => {
        const erros = M.validar(s);
        const marc = new Set();
        erros.forEach((e) => (e.adesivos || []).forEach((i) => marc.add(i)));
        const ed = $('.rede-ed', m);
        ed.innerHTML = '';
        ed.appendChild(rede(s, { editavel: true, grade: true, marcados: marc, q: tam(), aoTocar: (i) => {
          if (i % 9 === 4) { toast('Os centros não mudam: cada face tem a cor do seu centro.'); return; }
          s[i] = pincel; desenhar();
        } }));
        const conta = {};
        s.forEach((c) => c && (conta[c] = (conta[c] || 0) + 1));
        $('.paleta', m).innerHTML = CORES.map((c) => `<button data-cor="${c}" aria-pressed="${c === pincel}" aria-label="${M.corNome(c)}" style="background:${HEX[c]}"><span>${conta[c] || 0}/9</span></button>`).join('');
        const usar = $('[data-acao=usar]', m);
        usar.disabled = erros.length > 0;
        $('.msgs', m).innerHTML = erros.length ? erros.slice(0, 2).map((e) => `<div class="aviso">${ICO.alerta}<span>${esc(e.msg)}</span></div>`).join('') : `<div class="nota" style="background:var(--okbg);color:#06603a">${ICO.check}<span>Cores conferidas: esse cubo existe. ${esc(statusDe(s).replace(/^./, (c) => c.toUpperCase()))}.</span></div>`;
      };
      desenhar();
      m.onclick = async (e) => {
        const b = e.target.closest('[data-acao],[data-cor]');
        if (!b) return;
        if (b.dataset.cor) { pincel = b.dataset.cor; store.set('pincel', pincel); desenhar(); return; }
        const a = b.dataset.acao;
        if (a === 'fechar') { m.remove(); return res(null); }
        if (a === 'usar' && !M.validar(s).length) { m.remove(); return res(s); }
        if (a === 'camera') { m.remove(); return res(await lerCubo()); }
      };
    });
  }

  // ================= TREINO =================
  function telaTreino(aba) {
    store.set('treinoAba', aba);
    const v = mostrar(`<div class="segm glass lente" role="group" aria-label="Treino">
      <button data-t="cronometro" aria-pressed="${aba === 'cronometro'}">Cronômetro</button><button data-t="livre" aria-pressed="${aba === 'livre'}">Cubo livre</button><button data-t="desafios" aria-pressed="${aba === 'desafios'}">Desafios</button></div><div class="corpo"></div>`, 'treino');
    $('.segm', v).onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) ir('#treino/' + b.dataset.t); };
    const corpo = $('.corpo', v);
    if (aba === 'livre') return treinoLivre(corpo);
    if (aba === 'desafios') return treinoDesafios(corpo);
    return cronometro(corpo);
  }
  // ---------------- cronômetro ----------------
  function cronometro(el) {
    const T = { lista: store.get('tempos', []), insp: store.get('inspecao', true), estado: 'parado', t0: 0, raf: 0, mix: M.scramble(20) };
    el.innerHTML = `<div class="cartao glass"><div style="display:flex;align-items:center;gap:8px"><span class="rot">Embaralhe assim (amarelo em cima, verde de frente)</span><button class="ico" data-acao="novo" aria-label="Outro embaralhamento" style="margin-left:auto;width:36px;height:36px">${ICO.embaralhar}</button></div><div class="embaralho" style="margin-top:10px"></div></div>
      <div class="relogio glass lente" style="margin-top:12px" tabindex="0" role="button" aria-label="Cronômetro: toque para começar e para parar"><div class="t mono">0.00</div><div class="sub">Toque aqui para começar</div></div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:12px;padding:0 4px"><label style="display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:600"><input type="checkbox" class="insp" ${T.insp ? 'checked' : ''} style="width:20px;height:20px;accent-color:#0c0c0c"> 15 segundos para olhar o cubo antes</label></div>
      <div class="stats"><div class="glass"><b class="s-melhor">–</b><small>melhor</small></div><div class="glass"><b class="s-m5">–</b><small>média de 5</small></div><div class="glass"><b class="s-n">0</b><small>montagens</small></div></div>
      <div class="cartao glass" style="margin-top:12px"><div style="display:flex;align-items:center"><span class="rot">Seus tempos</span><button class="link" data-acao="limpar" style="margin-left:auto;font-size:13.5px">Apagar todos</button></div><div class="tempos"></div><p class="mut" style="font-size:13px;margin-top:10px">A média de 5 tira o melhor e o pior tempo e faz a média dos 3 do meio. Toque num tempo para apagar.</p></div>`;
    const tEl = $('.t', el), sub = $('.sub', el), rel = $('.relogio', el);
    const fmt = (ms) => { const s = ms / 1000; return s >= 60 ? `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}` : s.toFixed(2); };
    const media5 = () => { if (T.lista.length < 5) return null; const l = T.lista.slice(-5).map((x) => x.ms).sort((a, b) => a - b).slice(1, 4); return l.reduce((a, b) => a + b, 0) / 3; };
    const desenhar = () => {
      $('.embaralho', el).innerHTML = T.mix.map((m) => `<span>${esc(curto(m))}</span>`).join('');
      $('.tempos', el).innerHTML = T.lista.length ? T.lista.slice().reverse().map((x, k) => `<button data-del="${T.lista.length - 1 - k}" aria-label="Apagar ${fmt(x.ms)}">${fmt(x.ms)}</button>`).join('') : '<span class="mut" style="font-size:14px">Nenhum tempo ainda.</span>';
      const melhor = T.lista.length ? Math.min(...T.lista.map((x) => x.ms)) : null;
      $('.s-melhor', el).textContent = melhor ? fmt(melhor) : '–';
      const m5 = media5();
      $('.s-m5', el).textContent = m5 ? fmt(m5) : '–';
      $('.s-n', el).textContent = T.lista.length;
    };
    const loop = () => {
      const agora = performance.now();
      if (T.estado === 'inspecao') {
        const r = 15 - Math.floor((agora - T.t0) / 1000);
        tEl.textContent = r > 0 ? String(r) : '0';
        tEl.className = 't mono insp';
      } else if (T.estado === 'rodando') {
        tEl.textContent = fmt(agora - T.t0);
        tEl.className = 't mono';
      }
      T.raf = requestAnimationFrame(loop);
    };
    const toque = () => {
      if (T.estado === 'parado') {
        if (T.insp) { T.estado = 'inspecao'; T.t0 = performance.now(); sub.textContent = 'Olhe o cubo. Toque de novo para começar a montar.'; }
        else { T.estado = 'rodando'; T.t0 = performance.now(); sub.textContent = 'Toque para parar'; }
        cancelAnimationFrame(T.raf); loop();
      } else if (T.estado === 'inspecao') {
        T.estado = 'rodando'; T.t0 = performance.now(); sub.textContent = 'Toque para parar';
      } else if (T.estado === 'rodando') {
        const ms = performance.now() - T.t0;
        cancelAnimationFrame(T.raf);
        T.estado = 'parado';
        tEl.textContent = fmt(ms); tEl.className = 't mono pronto';
        T.lista.push({ ms: Math.round(ms), em: Date.now() });
        if (T.lista.length > 200) T.lista.shift();
        store.set('tempos', T.lista);
        T.mix = M.scramble(20);
        sub.textContent = 'Toque para começar outra';
        desenhar();
      }
    };
    rel.addEventListener('pointerdown', (e) => { e.preventDefault(); toque(); });
    rel.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); toque(); } });
    const tecla = (e) => { if (e.code === 'Space' && document.activeElement === document.body) { e.preventDefault(); toque(); } };
    document.addEventListener('keydown', tecla);
    saida = () => { cancelAnimationFrame(T.raf); document.removeEventListener('keydown', tecla); };
    el.onclick = (e) => {
      const b = e.target.closest('[data-acao],[data-del]');
      if (!b) return;
      if (b.dataset.del) { T.lista.splice(+b.dataset.del, 1); store.set('tempos', T.lista); desenhar(); return; }
      if (b.dataset.acao === 'novo') { T.mix = M.scramble(20); desenhar(); }
      if (b.dataset.acao === 'limpar' && T.lista.length) { perguntar('Apagar todos os tempos?', 'Isso não dá para desfazer.', ['Apagar', 'Cancelar']).then((r) => { if (r === 0) { T.lista = []; store.set('tempos', T.lista); desenhar(); } }); }
    };
    $('.insp', el).onchange = (e) => { T.insp = e.target.checked; store.set('inspecao', T.insp); };
    desenhar();
  }
  // ---------------- teclado de giros (nomes simples) ----------------
  const TECLAS = ['R', "R'", "L'", 'L', 'U', "U'", "D'", 'D', 'F', "F'", 'y', "y'"];
  function teclado(aoGirar, lista = TECLAS) {
    const t = document.createElement('div');
    t.className = 'teclado';
    t.innerHTML = lista.map((m) => `<button data-m="${esc(m)}" aria-label="${esc(M.nomeGiro(m))}"><span class="icone-giro" style="width:30px;height:30px;border-radius:9px">${iconeGiro(m).replace('<svg', '<svg width="22" height="22"')}</span>${esc(curto(m))}</button>`).join('');
    t.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) aoGirar(b.dataset.m, b); };
    return t;
  }
  // ---------------- cubo livre ----------------
  function treinoLivre(el) {
    let s = store.get('livre', null) || M.apply(M.solved(), M.scramble(25));
    el.innerHTML = `<div class="guia"><div class="slot-palco"></div><div>
      <div class="cartao glass"><span class="rot">Cubo livre</span><p class="mut" style="margin-top:6px;font-size:14.5px">Gire com os botões. Peça uma dica explicada quando travar, ou escolha uma peça para resolver.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><button class="btn" data-acao="dica">${ICO.dica} Dica explicada</button><button class="btn sec" data-acao="peca">${ICO.alvo} Uma peça</button>
      <button class="btn sm sec" data-acao="embaralhar">${ICO.embaralhar} Embaralhar</button><button class="btn sm sec" data-acao="arrumar">${ICO.check} Montar</button></div>
      <div class="caixa-dica"></div></div>
      <div class="slot-teclado"></div></div></div>`;
    const pal = palco({});
    pal.classList.add('compacto');
    $('.slot-palco', el).appendChild(pal);
    V.definir(s);
    const status = () => { store.set('livre', s); };
    $('.slot-teclado', el).appendChild(teclado(async (m) => { s = M.apply(s, [m]); status(); $('.caixa-dica', el).innerHTML = ''; V.seta(null); V.destacar(null); await V.tocar([m], { dur: 220 }); if (M.isSolved(s)) toast('Cubo montado!'); }));
    el.onclick = async (e) => {
      const b = e.target.closest('[data-acao]');
      if (!b) return;
      const a = b.dataset.acao;
      if (a === 'embaralhar') { s = M.apply(M.solved(), M.scramble(25)); status(); V.definir(s); $('.caixa-dica', el).innerHTML = ''; }
      if (a === 'arrumar') { s = M.solved(); status(); V.definir(s); $('.caixa-dica', el).innerHTML = ''; }
      if (a === 'dica') {
        if (M.isSolved(s)) { toast('O cubo já está montado. Embaralhe primeiro.'); return; }
        const d = P.dica(s);
        if (!d) return;
        V.destacar(d.foco, d.destino && !M.pieceSolved(s, d.destino) ? [M.home(s, d.destino)] : null);
        V.seta(d.giros[0] && d.giros[0].m);
        $('.caixa-dica', el).innerHTML = `<div class="nota" style="display:block;margin-top:14px"><span class="rot">${esc(nomeEtapa(d.etapa))}</span><b style="display:block;font-size:17px;color:var(--ink);margin-top:4px">${cores(d.titulo)}</b><p style="margin-top:6px">${cores(d.explica)}</p><div class="lista-giros">${d.giros.map((g) => `<span>${esc(curto(g.m))}</span>`).join('')}</div><button class="btn bloco" data-acao="seguir-dica" style="margin-top:12px">${ICO.play} Fazer esta dica giro a giro</button></div>`;
        V.vista(d.foco && d.foco.length <= 2 ? 'auto' : 'cima');
      }
      if (a === 'seguir-dica') {
        const d = P.dica(s);
        abrirGuia({ titulo: 'Dica: ' + d.titulo, meta: 'dica', estado: s, passos: [d], real: false, voltar: () => ir('#treino/livre'), aoTerminar: (t) => store.set('livre', t) });
      }
      if (a === 'peca') telaEscolherPeca(s, { real: false, voltar: () => ir('#treino/livre'), aoFim: (t) => { store.set('livre', t); ir('#treino/livre'); } });
    };
  }
  // ---------------- desafios ----------------
  function treinoDesafios(el) {
    const feitos = store.get('desafios', {});
    const grupos = { margarida: 'Margarida', cruz: 'Cruz branca', canto: 'Cantos brancos', meio: 'Segunda camada', amarela: 'Camada 3' };
    let html = '<div class="cartao glass"><span class="rot">Desafios</span><p class="mut" style="margin-top:6px;font-size:14.5px">Cada desafio monta um cubo quase pronto e pede uma peça ou uma etapa. Tente com os botões; se travar, veja a resolução explicada giro a giro.</p></div><div class="desafios" style="margin-top:12px">';
    for (const d of P.DESAFIOS) {
      html += `<button class="meta glass" data-d="${d.id}"><span class="bola">${iconeGiro(d.grupo === 'amarela' ? 'U' : d.grupo === 'meio' ? 'y' : d.grupo === 'canto' ? 'R' : 'F')}</span><span><b>${esc(d.titulo)}</b><small>${esc(grupos[d.grupo])} · <span class="nivel">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= d.nivel ? 'on' : ''}"></i>`).join('')}</span></small></span><span class="ok">${feitos[d.id] ? `<span class="chip ok">${feitos[d.id]}×</span>` : ICO.seta}</span></button>`;
    }
    el.innerHTML = html + '</div>';
    el.onclick = (e) => { const b = e.target.closest('[data-d]'); if (b) abrirDesafio(b.dataset.d, el); };
  }
  function abrirDesafio(id, el, o = {}) {
    const info = P.DESAFIOS.find((d) => d.id === id);
    const x = P.montarDesafio(id, o.seed || (Date.now() & 0x7fffffff));
    if (!x) { toast('Não consegui montar esse desafio agora. Tente de novo.'); return; }
    let s = x.estado.slice(), giros = 0, concluido = false;
    const alvo = x.alvo;
    const destaque = () => {
      if (x.meta.tipo === 'peca' || x.meta.tipo === 'petala') V.destacar([alvo], x.meta.tipo === 'peca' && !M.pieceSolved(s, alvo) ? [M.home(s, alvo)] : null);
      else V.destacar(null);
    };
    const corpo = o.dentro || el;
    corpo.innerHTML = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">${o.dentro ? '' : `<button class="ico" data-acao="voltar" aria-label="Voltar">${ICO.voltar}</button>`}<div><span class="rot">Desafio</span><h2 style="font-size:20px">${esc(info.titulo)}</h2></div></div>
      <div class="guia"><div class="slot-palco"></div><div>
      <div class="passo-c glass"><p class="exp" style="margin-top:0">${cores(x.texto)}</p><p class="mut" style="font-size:13.5px;margin-top:8px">Dá para fazer em ${x.minimo} giro${x.minimo > 1 ? 's' : ''} seguindo as lições (um giro duplo conta 2). <span class="cont-giros"></span></p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><button class="btn sm" data-acao="resolucao">${ICO.livro} Ver a resolução</button><button class="btn sm sec" data-acao="reiniciar">${ICO.vista} Recomeçar</button></div><div class="ok-desafio"></div></div>
      <div class="slot-teclado"></div></div></div>`;
    const pal = palco({});
    pal.classList.add('compacto');
    $('.slot-palco', corpo).appendChild(pal);
    V.definir(s);
    destaque();
    V.vista(x.meta.tipo === 'peca' || x.meta.tipo === 'petala' ? 'auto' : 'cima');
    const conferir = () => {
      $('.cont-giros', corpo).textContent = giros ? `Você já fez ${giros}.` : '';
      if (!concluido && P.desafioOk(s, x.meta)) {
        concluido = true;
        const feitos = store.get('desafios', {});
        feitos[id] = (feitos[id] || 0) + 1;
        store.set('desafios', feitos);
        $('.ok-desafio', corpo).innerHTML = `<div class="nota" style="background:var(--okbg);color:#06603a">${ICO.trofeu}<span><b>Conseguiu!</b> ${giros} giro${giros > 1 ? 's' : ''}${giros <= x.minimo ? ', igual ou melhor que o caminho das lições' : ''}.</span></div><button class="btn bloco" data-acao="outro" style="margin-top:10px">Outro desafio igual ${ICO.seta}</button>`;
        if (o.aoConcluir) o.aoConcluir();
      }
    };
    $('.slot-teclado', corpo).appendChild(teclado(async (m) => { s = M.apply(s, [m]); giros++; await V.tocar([m], { dur: 220 }); destaque(); conferir(); }));
    corpo.onclick = (e) => {
      const b = e.target.closest('[data-acao]');
      if (!b) return;
      const a = b.dataset.acao;
      if (a === 'voltar') return treinoDesafios(el);
      if (a === 'reiniciar') { s = x.estado.slice(); giros = 0; concluido = false; V.definir(s); destaque(); conferir(); $('.ok-desafio', corpo).innerHTML = ''; }
      if (a === 'outro') abrirDesafio(id, el, o);
      if (a === 'resolucao') {
        const volta = o.voltar || (() => ir('#treino/desafios'));
        abrirGuia({ titulo: info.titulo, meta: 'desafio', peca: x.meta.tipo === 'peca' || x.meta.tipo === 'petala' ? alvo : null, estado: x.estado, passos: x.plano.passos, real: false, demo: true, voltar: volta });
      }
    };
  }

  // ================= LIÇÃO =================
  function telaLicao(id, k0 = 0) {
    const l = LI.LICOES.find((x) => x.id === id);
    if (!l) return ir('#trilha');
    const telas = l.telas.concat([{ t: 'fim' }]);
    let k = 0;
    const v = mostrar(`<div class="licao"><div class="cab"><button class="ico" data-acao="sair" aria-label="Fechar a lição">${ICO.fechar}</button><div class="barra"><i></i></div><span class="chip mono">${LI.LICOES.indexOf(l) + 1}/${LI.LICOES.length}</span></div><div class="tela"></div></div>`, null);
    const tela = $('.tela', v);
    const barra = $('.barra i', v);
    $('[data-acao=sair]', v).onclick = () => ir('#trilha');
    const pe = (podeSeguir = true, rotulo = 'Continuar') => `<div class="pe">${k ? `<button class="btn sec" data-nav="-1" style="flex:0 0 auto;width:56px" aria-label="Voltar">${ICO.voltar}</button>` : ''}<button class="btn lg" data-nav="1" ${podeSeguir ? '' : 'disabled'}>${esc(rotulo)} ${ICO.seta}</button></div>`;
    const desenhar = () => {
      V.parar(); V.seta(null); V.destacar(null); V.aoTocar(null);
      barra.style.width = `${(100 * k) / (telas.length - 1)}%`;
      const t = telas[k];
      tela.innerHTML = '';
      const txt = (h, ps, extra = '') => `<div class="txt glass">${t.rot ? `<span class="rot">${esc(t.rot)}</span>` : ''}${h ? `<h2 style="${t.rot ? 'margin-top:6px' : ''}">${cores(h)}</h2>` : ''}${(ps || []).map((p) => `<p>${cores(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p>`).join('')}${t.lista ? `<ul>${t.lista.map((x) => `<li>${cores(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</li>`).join('')}</ul>` : ''}${extra}</div>`;
      if (t.t === 'texto') {
        if (t.cubo) { tela.appendChild(palco({ dica: t.cubo.dica })); montarCubo(t.cubo); }
        tela.insertAdjacentHTML('beforeend', txt(t.h, t.p) + pe());
      } else if (t.t === 'giro') {
        tela.appendChild(palco({}));
        V.definir(M.solved()); V.vista('cima'); V.seta(t.m);
        tela.insertAdjacentHTML('beforeend', txt(t.h || M.nomeGiro(t.m), t.p, `<div style="display:flex;align-items:center;gap:12px;margin-top:14px"><span class="icone-giro">${iconeGiro(t.m)}</span><p class="mut" style="margin:0;font-size:14.5px">${esc(M.comoGiro(t.m))}</p></div><button class="btn sec bloco" data-acao="ver" style="margin-top:14px">${ICO.play} Ver o giro</button>`) + pe());
      } else if (t.t === 'quiz') {
        if (t.cubo) { tela.appendChild(palco({})); montarCubo(t.cubo); }
        tela.insertAdjacentHTML('beforeend', txt(t.h, t.p, `<div class="opcoes">${t.op.map((o, i) => `<button data-op="${i}">${t.cores ? `<span class="bolinha" style="background:${HEX[t.cores[i]]}"></span>` : ''}${cores(o)}</button>`).join('')}</div><div class="exp-quiz"></div>`) + pe(false));
      } else if (t.t === 'demo' || t.t === 'manobra') {
        const d = t.t === 'demo' ? P.cenario(t.cenario, t.seed || 1) : manobraFixa(t);
        if (!d) { k++; return desenhar(); }
        tela.insertAdjacentHTML('beforeend', txt(t.h, t.p, `<button class="btn bloco" data-acao="abrir-demo" style="margin-top:14px">${ICO.play} ${esc(t.botao || 'Ver giro a giro')}</button>`));
        tela.appendChild(palco({}));
        V.definir(d.estado);
        const p0 = d.passo;
        V.destacar(p0.foco, p0.destino ? [M.home(d.estado, p0.destino)] : null);
        V.vista(p0.foco && p0.foco.length <= 2 ? 'auto' : 'cima');
        tela.insertAdjacentHTML('beforeend', pe());
        tela._demo = d;
      } else if (t.t === 'desafio') {
        tela.insertAdjacentHTML('beforeend', txt(t.h, t.p));
        const dentro = document.createElement('div');
        tela.appendChild(dentro);
        tela.insertAdjacentHTML('beforeend', pe(true, t.pular ? 'Continuar' : 'Continuar'));
        abrirDesafio(t.id, dentro, { dentro, seed: t.seed, voltar: () => telaLicao(id, kAtual) });
      } else if (t.t === 'treinoGiros') {
        treinoGiros(t);
      } else if (t.t === 'real') {
        tela.insertAdjacentHTML('beforeend', txt(t.h, t.p, `<div style="display:grid;gap:8px;margin-top:14px"><button class="btn" data-acao="real">${ICO.camera} ${esc(t.botao || 'Fazer no meu cubo')}</button></div>`) + pe(true, 'Continuar sem o cubo'));
      } else if (t.t === 'fim') {
        progresso[l.id] = Date.now();
        store.set('licoes', progresso);
        const px = proxima();
        tela.insertAdjacentHTML('beforeend', `<div class="pronto-c glass lente"><div class="selo">${ICO.check}</div><h2>Lição concluída</h2><p>${esc(l.titulo)}</p><div style="display:grid;gap:8px;margin-top:16px">${px ? `<button class="btn lg" data-acao="prox" data-id="${px.id}">Próxima: ${esc(px.titulo)} ${ICO.seta}</button>` : ''}<button class="btn sec" data-acao="trilha">Voltar para a trilha</button></div></div>`);
      }
      vidro();
      window.scrollTo({ top: 0 });
    };
    let kAtual = 0;
    const irPara = (n) => { k = Math.max(0, Math.min(telas.length - 1, n)); kAtual = k; desenhar(); };
    function montarCubo(c) {
      let s = M.solved();
      if (c.estado === 'embaralhado') s = M.apply(s, M.scramble(25, P.sorteio(c.seed || 5)));
      else if (c.cenario) { const d = P.cenario(c.cenario, c.seed || 1); if (d) s = d.estado; }
      if (c.ate) s = P.planejar(s, c.ate).s;
      if (c.alg) s = M.apply(s, c.alg);
      if (c.ate || c.estado === 'embaralhado') { const n = P.normalizar(s); s = n.s; }
      V.definir(s);
      const destino = c.destinoDe ? (M.pieceSolved(s, c.destinoDe) ? null : [M.home(s, c.destinoDe)]) : c.destino || null;
      V.destacar(c.foco || null, destino);
      V.vista(c.vista || 'cima');
      if (c.seta) V.seta(c.seta);
    }
    function treinoGiros(t) {
      const lista = t.giros || TECLAS;
      let rodada = 0, acertos = 0, pedido = null;
      const total = t.rodadas || 6;
      tela.appendChild(palco({})).classList.add('compacto');
      V.definir(M.solved()); V.vista('cima');
      tela.insertAdjacentHTML('beforeend', `<div class="txt glass"><span class="rot">Treino de giros</span><h2 class="pedido" style="margin-top:6px"></h2><p class="mut ped-sub" style="font-size:14.5px"></p></div>`);
      const tec = teclado(async (m, b) => {
        if (!pedido) return;
        if (m === pedido) {
          b.classList.add('certo');
          acertos++;
          await V.tocar([m]);
          b.classList.remove('certo');
          proximo();
        } else {
          b.classList.remove('errado'); void b.offsetWidth; b.classList.add('errado');
          $('.ped-sub', tela).textContent = `Esse é "${M.nomeGiro(m)}". Procure "${M.nomeGiro(pedido)}".`;
        }
      }, lista);
      tela.appendChild(tec);
      tela.insertAdjacentHTML('beforeend', pe(false));
      const proximo = () => {
        rodada++;
        if (rodada > total) {
          pedido = null;
          $('.pedido', tela).textContent = `Feito! ${total} giros certos.`;
          $('.ped-sub', tela).textContent = 'Você já sabe o nome de cada giro. Continue a lição.';
          V.seta(null);
          $('[data-nav="1"]', tela).disabled = false;
          return;
        }
        let m;
        do { m = lista[(Math.random() * lista.length) | 0]; } while (m === pedido && lista.length > 1);
        pedido = m;
        $('.pedido', tela).textContent = `${rodada}/${total}: ${M.nomeGiro(m)}`;
        $('.ped-sub', tela).textContent = t.comSeta === false ? 'Toque no botão certo.' : 'A seta no cubo mostra o giro. Toque no botão certo.';
        if (t.comSeta !== false) V.seta(m);
      };
      proximo();
    }
    function manobraFixa(t) {
      let s = M.solved();
      if (t.cenario) { const d = P.cenario(t.cenario, t.seed || 1); if (d) s = d.estado; }
      if (t.estado) s = M.apply(s, t.estado);
      const ini = s.slice();
      const giros = [];
      const lista = M.parse(t.alg);
      const vezes = t.repetir || 1;
      for (let r = 1; r <= vezes; r++) lista.forEach((m, j) => { s = M.apply(s, [m]); giros.push({ m, nome: M.nomeGiro(m), como: M.comoGiro(m), porque: typeof t.porque === 'function' ? t.porque(j, r) : (t.porque || [])[j] || M.comoGiro(m), rep: vezes > 1 ? r : undefined, reps: vezes > 1 ? vezes : undefined }); });
      return { estado: ini, passo: { etapa: t.etapa || 'licao', titulo: t.titulo || t.h, explica: t.explica || (t.p || []).join(' '), foco: t.foco || [], destino: t.destino || null, manobra: t.nomeManobra ? { nome: t.nomeManobra, vezes } : null, giros, inicio: ini, fim: s, depois: t.depois || 'Pronto!' } };
    }
    v.onclick = async (e) => {
      const b = e.target.closest('[data-nav],[data-acao],[data-op]');
      if (!b || b.disabled) return;
      if (b.dataset.nav) return irPara(k + +b.dataset.nav);
      const t = telas[k];
      if (b.dataset.op != null) {
        const i = +b.dataset.op;
        const certa = i === t.certa;
        $$('.opcoes button', tela).forEach((x, j) => { x.disabled = true; if (j === t.certa) x.classList.add('certa'); else if (j === i) x.classList.add('errada'); });
        $('.exp-quiz', tela).innerHTML = `<div class="nota" style="${certa ? 'background:var(--okbg);color:#06603a' : ''}">${certa ? ICO.check : ICO.info}<span>${certa ? '<b>Isso!</b> ' : '<b>Quase.</b> '}${cores(t.exp)}</span></div>`;
        $('[data-nav="1"]', tela).disabled = false;
        return;
      }
      const a = b.dataset.acao;
      if (a === 'ver') { b.disabled = true; await V.tocar([t.m], { dur: 650 }); await sleep(450); await V.tocar([M.invMove(t.m)], { dur: 300 }); V.seta(t.m); b.disabled = false; }
      if (a === 'abrir-demo') {
        const d = tela._demo;
        abrirGuia({ titulo: t.h, meta: 'licao', estado: d.estado, passos: [d.passo], real: false, demo: true, voltar: () => telaLicao(id, kAtual), aoFim: () => telaLicao(id, kAtual + 1) });
      }
      if (a === 'real') {
        const cubo = await lerCubo();
        if (!cubo) return;
        store.set('meuCubo', cubo);
        comecarMeta(t.meta, cubo, { voltar: () => telaLicao(id, kAtual), aoFim: () => telaLicao(id, kAtual + 1) });
      }
      if (a === 'prox') ir('#licao/' + b.dataset.id);
      if (a === 'trilha') ir('#trilha');
    };
    irPara(k0);
  }

  // ================= vidro líquido: refração na borda (Chrome/Edge/Android) =================
  const vidro = (() => {
    const canRefract = !!navigator.userAgentData && window.CSS && CSS.supports('backdrop-filter', 'url(#a)');
    if (!canRefract) return () => {};
    const NS = 'http://www.w3.org/2000/svg', defs = document.createElementNS(NS, 'svg'), cache = {};
    let uid = 0;
    defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.appendChild(defs);
    const MAX = 2.2;
    const mapa = (w, h, r, bez) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
      const c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
      const x2 = c2.getContext('2d'), im2 = x2.createImageData(w, h), d2 = im2.data;
      const hw = w / 2, hh = h / 2;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const px = i + 0.5 - hw, py = j + 0.5 - hh, ax = Math.abs(px), ay = Math.abs(py);
        const qx = ax - (hw - r), qy = ay - (hh - r);
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0), ol = Math.hypot(ox, oy);
        const dist = r - (ol + Math.min(Math.max(qx, qy), 0));
        const k = (j * w + i) * 4;
        let vx = 0, vy = 0, a = 0;
        if (dist > 0 && dist < bez) {
          let nx, ny;
          if (ol > 0) { nx = -ox / ol; ny = -oy / ol; } else if (qx > qy) { nx = -1; ny = 0; } else { nx = 0; ny = -1; }
          nx *= px < 0 ? -1 : 1; ny *= py < 0 ? -1 : 1;
          const t = 1 - dist / bez, m = t * t;
          vx = nx * m; vy = ny * m; a = Math.min(1, t * 1.6);
        }
        d[k] = 128 + vx * 127; d[k + 1] = 128 + vy * 127; d[k + 2] = 128; d[k + 3] = 255;
        d2[k] = d2[k + 1] = d2[k + 2] = 255; d2[k + 3] = a * 255;
      }
      x.putImageData(im, 0, 0); x2.putImageData(im2, 0, 0);
      return { url: c.toDataURL(), mask: c2.toDataURL(), scale: 2 * MAX * bez };
    };
    const aplicar = (el) => {
      const b = el.getBoundingClientRect(), w = Math.round(b.width), h = Math.round(b.height);
      if (w < 8 || h < 8 || w * h > 700000) return;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      const bez = Math.max(6, Math.min(22, Math.min(w, h) * 0.22));
      const key = w + 'x' + h + 'r' + Math.round(r);
      if (!cache[key]) {
        const m = mapa(w, h, r, bez), id = 'lg' + uid++;
        const f = document.createElementNS(NS, 'filter');
        f.setAttribute('id', id); f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse');
        f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', w); f.setAttribute('height', h);
        f.setAttribute('color-interpolation-filters', 'sRGB');
        f.innerHTML = `<feImage href="${m.url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/><feImage href="${m.mask}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="rim"/><feGaussianBlur in="SourceGraphic" stdDeviation="${h < 90 ? 6 : 3.5}" edgeMode="duplicate" result="soft"/><feDisplacementMap in="SourceGraphic" in2="map" scale="${m.scale.toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="lens"/><feGaussianBlur in="lens" stdDeviation="0.6" result="lens2"/><feComposite in="lens2" in2="rim" operator="in" result="edge"/><feMerge><feMergeNode in="soft"/><feMergeNode in="edge"/></feMerge>`;
        defs.appendChild(f); cache[key] = id;
      }
      const v = `url(#${cache[key]}) saturate(170%)`;
      el.style.backdropFilter = v; el.style.webkitBackdropFilter = v;
    };
    document.documentElement.classList.add('lg-refract');
    const ro = window.ResizeObserver ? new ResizeObserver((es) => es.forEach((e) => aplicar(e.target))) : null;
    return () => requestAnimationFrame(() => $$('.glass.lente').forEach((el) => { if (!el._lente) { el._lente = 1; ro && ro.observe(el); } aplicar(el); }));
  })();
  // brilho que passa quando o cartão aparece
  if (window.IntersectionObserver) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.4 });
    new MutationObserver(() => $$('.glass:not(.in):not([data-io])').forEach((el) => { el.dataset.io = 1; io.observe(el); })).observe(document.body, { childList: true, subtree: true });
  }

  // ================= instalar (PWA) =================
  try { if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
  let pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedidoInstalar = e; $('#instalar').hidden = false; });
  $('#instalar').onclick = async () => {
    if (pedidoInstalar) { pedidoInstalar.prompt(); await pedidoInstalar.userChoice.catch(() => {}); pedidoInstalar = null; $('#instalar').hidden = true; return; }
    perguntar('Instalar no iPhone', 'No Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".', ['Entendi']);
  };
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone;
  if (ios) $('#instalar').hidden = false;

  // para testes automáticos
  window.__cubo = { M, P, V, get G() { return G; }, abrirGuia, rota, comecarMeta, editarCubo };
  rota();
})();
