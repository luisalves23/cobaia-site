/* Cubo mágico: o modelo do cubo.
   54 adesivos na ordem URFDLB (a mesma do cubejs / Kociemba). Cada adesivo guarda uma COR,
   escrita com a letra da face onde ela fica no cubo montado com o amarelo em cima e o verde de frente:
   U amarelo, R laranja, F verde, D branco, L vermelho, B azul.
   Funciona no navegador (window.Modelo) e no Node (require). */
(function (root) {
  'use strict';
  const FACES = 'URFDLB';
  const N = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };

  function geom(i) {
    const f = FACES[(i / 9) | 0], k = i % 9, r = (k / 3) | 0, c = k % 3;
    let p;
    switch (f) {
      case 'U': p = [c - 1, 1, r - 1]; break;
      case 'R': p = [1, 1 - r, 1 - c]; break;
      case 'F': p = [c - 1, 1 - r, 1]; break;
      case 'D': p = [c - 1, -1, 1 - r]; break;
      case 'L': p = [-1, 1 - r, c - 1]; break;
      case 'B': p = [1 - c, 1 - r, -1]; break;
    }
    return { f, p, n: N[f] };
  }
  const G = Array.from({ length: 54 }, (_, i) => geom(i));
  const key = (p, n) => p.join(',') + '|' + n.join(',');
  const IDX = {};
  G.forEach((g, i) => (IDX[key(g.p, g.n)] = i));

  const AX = { x: 0, y: 1, z: 2 };
  // rotação de +90° (mão direita) em volta do eixo, q vezes
  function rot(v, a, q) {
    let [x, y, z] = v;
    for (let t = 0; t < ((q % 4) + 4) % 4; t++) {
      if (a === 'x') [y, z] = [-z, y];
      else if (a === 'y') [z, x] = [-x, z];
      else [x, y] = [-y, x];
    }
    return [x, y, z];
  }
  const ALL = [-1, 0, 1];
  // giro: eixo, camadas (valor da coordenada) e sentido
  const BASE = {
    R: ['x', [1], -1], L: ['x', [-1], 1], U: ['y', [1], -1], D: ['y', [-1], 1], F: ['z', [1], -1], B: ['z', [-1], 1],
    M: ['x', [0], 1], E: ['y', [0], 1], S: ['z', [0], -1],
    x: ['x', ALL, -1], y: ['y', ALL, -1], z: ['z', ALL, -1],
  };
  const PERM = {};
  for (const m in BASE) {
    const [a, layers, q] = BASE[m];
    const perm = new Array(54); // novo[perm[i]] = velho[i]
    for (let i = 0; i < 54; i++) {
      const g = G[i];
      perm[i] = layers.includes(g.p[AX[a]]) ? IDX[key(rot(g.p, a, q), rot(g.n, a, q))] : i;
    }
    PERM[m] = perm;
  }
  // permutação completa de cada giro (com ' e 2), para aplicar rápido
  const FULL = {};
  for (const m in BASE) {
    let p = PERM[m];
    FULL[m] = p;
    const p2 = new Array(54), p3 = new Array(54);
    for (let i = 0; i < 54; i++) p2[i] = p[p[i]];
    for (let i = 0; i < 54; i++) p3[i] = p[p2[i]];
    FULL[m + '2'] = p2;
    FULL[m + "'"] = p3;
  }

  function parse(alg) {
    if (Array.isArray(alg)) return alg.slice();
    const out = [];
    const re = /([URFDLBMESxyz])(2|')?('?)/g;
    const s = (alg || '').replace(/[()\[\]]/g, ' ').replace(/[’`´]/g, "'");
    let t;
    while ((t = re.exec(s))) out.push(t[1] + (t[2] === '2' ? '2' : t[2] === "'" || t[3] === "'" ? "'" : ''));
    return out;
  }
  const turns = (m) => (m.endsWith('2') ? 2 : m.endsWith("'") ? 3 : 1);
  function apply(state, moves) {
    let s = state.slice();
    for (const m of parse(moves)) {
      const p = FULL[m];
      if (!p) continue;
      const n = new Array(54);
      for (let i = 0; i < 54; i++) n[p[i]] = s[i];
      s = n;
    }
    return s;
  }
  const invMove = (m) => (m.endsWith('2') ? m : m.endsWith("'") ? m[0] : m + "'");
  const invert = (moves) => parse(moves).reverse().map(invMove);
  const solved = () => FACES.split('').flatMap((f) => Array(9).fill(f));
  // junta giros seguidos da mesma face (R R vira R2, R R' some)
  function simplify(list) {
    const out = [];
    for (const m of parse(list)) {
      const top = out[out.length - 1];
      if (top && top[0] === m[0]) {
        const t = (turns(top) + turns(m)) % 4;
        out.pop();
        if (t) out.push(m[0] + (t === 1 ? '' : t === 2 ? '2' : "'"));
      } else out.push(m);
    }
    return out;
  }

  // ---------------- posições e peças ----------------
  const posName = (p) => (p[1] === 1 ? 'U' : p[1] === -1 ? 'D' : '') + (p[2] === 1 ? 'F' : p[2] === -1 ? 'B' : '') + (p[0] === 1 ? 'R' : p[0] === -1 ? 'L' : '');
  const POS = {}; // nome -> { nome, p, idx: [adesivos], tipo }
  G.forEach((g, i) => {
    const nm = posName(g.p);
    (POS[nm] = POS[nm] || { nome: nm, p: g.p, idx: [] }).idx.push(i);
  });
  for (const nm in POS) POS[nm].tipo = POS[nm].idx.length === 3 ? 'canto' : POS[nm].idx.length === 2 ? 'aresta' : 'centro';
  const POS_OF = G.map((g) => posName(g.p)); // adesivo -> posição
  const CANTOS = Object.keys(POS).filter((k) => POS[k].tipo === 'canto');
  const ARESTAS = Object.keys(POS).filter((k) => POS[k].tipo === 'aresta');
  const stickerOn = (pos, face) => POS[pos].idx.find((i) => G[i].f === face);
  const center = (s, f) => s[FACES.indexOf(f) * 9 + 4];
  const faceOfColor = (s, c) => FACES.split('').find((f) => center(s, f) === c);
  const pieceKey = (cols) => cols.slice().sort().join('');
  const colorsAt = (s, pos) => POS[pos].idx.map((i) => s[i]);
  const keyAt = (s, pos) => pieceKey(colorsAt(s, pos));
  // onde está a peça com estas cores
  function locate(s, k) {
    const list = k.length === 3 ? CANTOS : ARESTAS;
    for (const pos of list) if (keyAt(s, pos) === k) return pos;
    return null;
  }
  // em que face está o adesivo de cor c da peça k
  function faceOfSticker(s, k, c) {
    const pos = locate(s, k);
    if (!pos) return null;
    const i = POS[pos].idx.find((j) => s[j] === c);
    return i == null ? null : G[i].f;
  }
  // lugar certo da peça k (pelos centros)
  function home(s, k) {
    const list = k.length === 3 ? CANTOS : ARESTAS;
    for (const pos of list) {
      const want = pieceKey(POS[pos].idx.map((i) => center(s, G[i].f)));
      if (want === k) return pos;
    }
    return null;
  }
  const stickerOk = (s, i) => s[i] === center(s, G[i].f);
  const posSolved = (s, pos) => POS[pos].idx.every((i) => stickerOk(s, i));
  function pieceSolved(s, k) {
    const pos = locate(s, k);
    return !!pos && posSolved(s, pos) && pos === home(s, k);
  }
  const isSolved = (s) => s.every((c, i) => stickerOk(s, i));
  // todas as peças (pelas cores do cubo montado)
  const SOLVED = solved();
  const PECAS = CANTOS.concat(ARESTAS).map((pos) => keyAt(SOLVED, pos));

  // ---------------- nomes em português ----------------
  const COR = {
    U: { m: 'amarelo', f: 'amarela', hex: '#FFD500' },
    R: { m: 'laranja', f: 'laranja', hex: '#FF6A00' },
    F: { m: 'verde', f: 'verde', hex: '#00A05A' },
    D: { m: 'branco', f: 'branca', hex: '#FFFFFF' },
    L: { m: 'vermelho', f: 'vermelha', hex: '#D7192D' },
    B: { m: 'azul', f: 'azul', hex: '#0052C4' },
  };
  const CICLO = 'FRBL';
  // ordem natural das cores de uma peça: branco ou amarelo primeiro, depois as do lado em volta do cubo
  function ordem(k) {
    const cols = k.split('');
    const out = [];
    if (cols.includes('D')) out.push('D');
    if (cols.includes('U')) out.push('U');
    const lados = cols.filter((c) => c !== 'D' && c !== 'U');
    if (lados.length === 2) {
      const [a, b] = lados;
      const ia = CICLO.indexOf(a), ib = CICLO.indexOf(b);
      if ((ia + 1) % 4 === ib) out.push(a, b);
      else out.push(b, a);
    } else out.push(...lados);
    return out;
  }
  const listaE = (arr) => (arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1]);
  // "a aresta branca e vermelha", "o canto branco, verde e laranja"
  function nomePeca(k, artigo = true) {
    const cs = ordem(k);
    if (k.length === 2) return (artigo ? 'a ' : '') + 'aresta ' + listaE(cs.map((c) => COR[c].f));
    return (artigo ? 'o ' : '') + 'canto ' + listaE(cs.map((c) => COR[c].m));
  }
  const corNome = (c, fem) => (COR[c] ? COR[c][fem ? 'f' : 'm'] : c);
  const FACE_NOME = { U: 'topo', D: 'base', F: 'frente', B: 'trás', R: 'direita', L: 'esquerda' };
  // descrição da posição, do ponto de vista de quem segura o cubo
  const LUGAR = {
    UF: 'no topo, na frente', UR: 'no topo, à direita', UB: 'no topo, atrás', UL: 'no topo, à esquerda',
    FR: 'no meio, entre a frente e a direita', FL: 'no meio, entre a frente e a esquerda', BR: 'no meio, atrás à direita', BL: 'no meio, atrás à esquerda',
    DF: 'embaixo, na frente', DR: 'embaixo, à direita', DB: 'embaixo, atrás', DL: 'embaixo, à esquerda',
    UFR: 'no topo, na frente à direita', UFL: 'no topo, na frente à esquerda', UBR: 'no topo, atrás à direita', UBL: 'no topo, atrás à esquerda',
    DFR: 'embaixo, na frente à direita', DFL: 'embaixo, na frente à esquerda', DBR: 'embaixo, atrás à direita', DBL: 'embaixo, atrás à esquerda',
  };
  // "entre o centro verde e o centro laranja"
  function entreCentros(s, pos) {
    const cs = POS[pos].idx.slice().sort((a, b) => 'UDFBLR'.indexOf(G[a].f) - 'UDFBLR'.indexOf(G[b].f)).map((i) => corNome(center(s, G[i].f)));
    return cs.length === 2 ? `entre o centro ${cs[0]} e o centro ${cs[1]}` : `entre os centros ${listaE(cs)}`;
  }
  // para onde aponta o adesivo de uma face: "para cima", "para você"...
  const APONTA = { U: 'para cima', D: 'para baixo', F: 'para a frente (para você)', B: 'para trás', R: 'para a direita', L: 'para a esquerda' };

  // ---------------- giros em português ----------------
  const GIRO = {
    R: ['Direita sobe', 'Gire a coluna da direita para cima.'],
    "R'": ['Direita desce', 'Gire a coluna da direita para baixo.'],
    R2: ['Direita 2 vezes', 'Gire a coluna da direita duas vezes (meia volta). Tanto faz o sentido.'],
    L: ['Esquerda desce', 'Gire a coluna da esquerda para baixo.'],
    "L'": ['Esquerda sobe', 'Gire a coluna da esquerda para cima.'],
    L2: ['Esquerda 2 vezes', 'Gire a coluna da esquerda duas vezes (meia volta). Tanto faz o sentido.'],
    U: ['Topo para a esquerda', 'Gire a fileira de cima para a esquerda.'],
    "U'": ['Topo para a direita', 'Gire a fileira de cima para a direita.'],
    U2: ['Topo 2 vezes', 'Gire a fileira de cima duas vezes (meia volta). Tanto faz o sentido.'],
    D: ['Base para a direita', 'Gire a fileira de baixo para a direita.'],
    "D'": ['Base para a esquerda', 'Gire a fileira de baixo para a esquerda.'],
    D2: ['Base 2 vezes', 'Gire a fileira de baixo duas vezes (meia volta). Tanto faz o sentido.'],
    F: ['Frente para a direita', 'Gire a face da frente como um volante para a direita (sentido do relógio).'],
    "F'": ['Frente para a esquerda', 'Gire a face da frente como um volante para a esquerda (contra o relógio).'],
    F2: ['Frente 2 vezes', 'Gire a face da frente duas vezes (meia volta). Tanto faz o sentido.'],
    B: ['Trás para a esquerda', 'Gire a face de trás: olhando de frente, a parte de cima dela vai para a esquerda.'],
    "B'": ['Trás para a direita', 'Gire a face de trás: olhando de frente, a parte de cima dela vai para a direita.'],
    B2: ['Trás 2 vezes', 'Gire a face de trás duas vezes (meia volta). Tanto faz o sentido.'],
    y: ['Cubo inteiro para a esquerda', 'Gire o cubo inteiro na mão para a esquerda: a face da direita vem para a frente. O amarelo continua em cima.'],
    "y'": ['Cubo inteiro para a direita', 'Gire o cubo inteiro na mão para a direita: a face da esquerda vem para a frente. O amarelo continua em cima.'],
    y2: ['Cubo inteiro meia volta', 'Gire o cubo inteiro na mão meia volta: a face de trás vem para a frente. O amarelo continua em cima.'],
  };
  const nomeGiro = (m) => (GIRO[m] ? GIRO[m][0] : m);
  const comoGiro = (m) => (GIRO[m] ? GIRO[m][1] : '');
  const isRot = (m) => 'xyz'.includes(m[0]);

  // ---------------- embaralhar ----------------
  function scramble(n = 22, rnd = Math.random) {
    const out = [];
    const ax = { R: 'x', L: 'x', U: 'y', D: 'y', F: 'z', B: 'z' };
    let last = '', lastAx = '', prevAx = '';
    while (out.length < n) {
      const f = 'URFDLB'[(rnd() * 6) | 0];
      if (f === last || (ax[f] === lastAx && ax[f] === prevAx)) continue;
      out.push(f + ['', "'", '2'][(rnd() * 3) | 0]);
      prevAx = lastAx; lastAx = ax[f]; last = f;
    }
    return out;
  }

  // ---------------- conferir se um cubo pintado existe ----------------
  // tabelas do Kociemba: adesivos de cada canto (o de cima/baixo primeiro, depois no sentido do relógio) e de cada aresta
  const F9 = (f, k) => FACES.indexOf(f) * 9 + k;
  const CF = [[F9('U', 8), F9('R', 0), F9('F', 2)], [F9('U', 6), F9('F', 0), F9('L', 2)], [F9('U', 0), F9('L', 0), F9('B', 2)], [F9('U', 2), F9('B', 0), F9('R', 2)],
    [F9('D', 2), F9('F', 8), F9('R', 6)], [F9('D', 0), F9('L', 8), F9('F', 6)], [F9('D', 6), F9('B', 8), F9('L', 6)], [F9('D', 8), F9('R', 8), F9('B', 6)]];
  const CC = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
  const EF = [[F9('U', 5), F9('R', 1)], [F9('U', 7), F9('F', 1)], [F9('U', 3), F9('L', 1)], [F9('U', 1), F9('B', 1)], [F9('D', 5), F9('R', 7)], [F9('D', 1), F9('F', 7)],
    [F9('D', 3), F9('L', 7)], [F9('D', 7), F9('B', 7)], [F9('F', 5), F9('R', 3)], [F9('F', 3), F9('L', 5)], [F9('B', 5), F9('L', 3)], [F9('B', 3), F9('R', 5)]];
  const EC = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
  const parity = (a) => { let p = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) p ^= 1; return p; };

  const OPOSTA = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' };
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // por que um canto pintado não existe (cols: letras relativas aos centros; cores: letras de cor)
  function porqueNao(cols, cores) {
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
      if (cols[i] === cols[j]) return `Um canto nunca tem a mesma cor duas vezes: algum desses quadradinhos está com a cor errada.`;
      if (OPOSTA[cols[i]] === cols[j]) return `${cap(corNome(cores[i]))} e ${corNome(cores[j])} ficam em lados opostos do cubo e nunca aparecem no mesmo canto: algum desses quadradinhos está com a cor errada.`;
    }
    return 'Essas três cores formam um canto, mas não nessa ordem: algum desses quadradinhos está com a cor errada.';
  }

  // devolve [] se o cubo existe; senão, a lista de problemas (com os adesivos suspeitos)
  function validar(s) {
    const erros = [];
    const falta = s.map((c, i) => (COR[c] ? -1 : i)).filter((i) => i >= 0);
    if (falta.length) return [{ tipo: 'falta', msg: `Faltam ${falta.length} quadradinho${falta.length > 1 ? 's' : ''} para pintar.`, adesivos: falta }];
    const centros = FACES.split('').map((f) => center(s, f));
    if (new Set(centros).size !== 6) {
      const rep = centros.filter((c, i) => centros.indexOf(c) !== i);
      return [{ tipo: 'centro', msg: `Duas faces estão com o centro ${corNome(rep[0])}. Cada face tem um centro de cor diferente: confira se a mesma face foi lida duas vezes.`, adesivos: FACES.split('').map((f, k) => k * 9 + 4).filter((i) => s[i] === rep[0]) }];
    }
    const conta = {};
    s.forEach((c) => (conta[c] = (conta[c] || 0) + 1));
    const ruins = Object.keys(COR).filter((c) => conta[c] !== 9);
    if (ruins.length) {
      const partes = ruins.map((c) => `${conta[c] || 0} ${conta[c] === 1 ? corNome(c) : plural(c)}`);
      let dica = '';
      const tem = (a) => ruins.includes(a);
      if (tem('L') && tem('R')) dica = ' Vermelho e laranja são os mais confundidos.';
      else if (tem('D') && tem('U')) dica = ' Branco e amarelo se confundem com luz amarelada.';
      erros.push({ tipo: 'contagem', msg: `Cada cor aparece 9 vezes, e aqui tem ${listaE(partes)}.${dica}`, adesivos: s.map((c, i) => (ruins.includes(c) && i % 9 !== 4 ? i : -1)).filter((i) => i >= 0) });
      return erros;
    }
    // letras relativas aos centros
    const faceOf = {};
    FACES.split('').forEach((f) => (faceOf[center(s, f)] = f));
    const t = s.map((c) => faceOf[c]);
    const cp = [], co = [], ep = [], eo = [];
    for (let j = 0; j < 8; j++) {
      const ids = CF[j], cols = ids.map((i) => t[i]);
      const o = cols.findIndex((c) => c === 'U' || c === 'D');
      const tri = o < 0 ? null : [cols[o], cols[(o + 1) % 3], cols[(o + 2) % 3]].join('');
      const k = tri ? CC.indexOf(tri) : -1;
      if (k < 0 || cols.filter((c) => c === 'U' || c === 'D').length !== 1) {
        erros.push({ tipo: 'peca', msg: `O canto ${LUGAR[posName(G[ids[0]].p)]}, tem ${listaE(ids.map((i) => corNome(s[i])))}. ${porqueNao(cols, ids.map((i) => s[i]))}`, adesivos: ids });
        continue;
      }
      cp.push(k); co.push(o);
    }
    for (let j = 0; j < 12; j++) {
      const ids = EF[j], a = t[ids[0]], b = t[ids[1]];
      let k = EC.indexOf(a + b), o = 0;
      if (k < 0) { k = EC.indexOf(b + a); o = 1; }
      if (k < 0) {
        erros.push({ tipo: 'peca', msg: `A aresta ${LUGAR[posName(G[ids[0]].p)]}, tem ${a === b ? `${corNome(s[ids[0]])} dos dois lados. Uma aresta nunca tem a mesma cor duas vezes` : `${corNome(s[ids[0]])} e ${corNome(s[ids[1]])}. ${cap(corNome(s[ids[0]]))} e ${corNome(s[ids[1]])} ficam em lados opostos do cubo e nunca aparecem na mesma aresta`}: um desses dois quadradinhos está com a cor errada.`, adesivos: ids });
        continue;
      }
      ep.push(k); eo.push(o);
    }
    if (erros.length) return erros;
    const repC = cp.filter((k, i) => cp.indexOf(k) !== i), repE = ep.filter((k, i) => ep.indexOf(k) !== i);
    if (repC.length || repE.length) {
      const ids = [];
      CF.forEach((f, j) => { if (repC.includes(cp[j])) ids.push(...f); });
      EF.forEach((f, j) => { if (repE.includes(ep[j])) ids.push(...f); });
      erros.push({ tipo: 'repetida', msg: 'A mesma peça aparece duas vezes. Algum quadradinho dessas peças está com a cor trocada.', adesivos: ids });
      return erros;
    }
    if (co.reduce((a, b) => a + b, 0) % 3) erros.push({ tipo: 'canto', msg: 'Um canto parece girado no lugar. Ou algum quadradinho foi pintado errado, ou alguém já tirou o canto e encaixou girado. Confira as cores; se estiverem certas, o cubo precisa ser desmontado e montado de novo.', adesivos: [] });
    if (eo.reduce((a, b) => a + b, 0) % 2) erros.push({ tipo: 'aresta', msg: 'Uma aresta parece virada ao contrário. Ou algum quadradinho foi pintado errado, ou o cubo já foi desmontado e montado errado.', adesivos: [] });
    if (parity(cp) !== parity(ep)) erros.push({ tipo: 'paridade', msg: 'Duas peças parecem trocadas de lugar. Isso só acontece com cor pintada errada ou com cubo desmontado e montado errado.', adesivos: [] });
    return erros;
  }
  function plural(c) {
    return { U: 'amarelos', R: 'laranjas', F: 'verdes', D: 'brancos', L: 'vermelhos', B: 'azuis' }[c] || c;
  }

  const api = {
    FACES, G, BASE, PERM, FULL, POS, POS_OF, CANTOS, ARESTAS, PECAS, COR, FACE_NOME, LUGAR, APONTA, GIRO,
    parse, apply, invert, invMove, turns, solved, simplify, scramble, posName,
    center, faceOfColor, pieceKey, colorsAt, keyAt, locate, home, faceOfSticker, stickerOn, stickerOk, posSolved, pieceSolved, isSolved,
    ordem, nomePeca, corNome, plural, listaE, entreCentros, nomeGiro, comoGiro, isRot, validar,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Modelo = api;
})(typeof self !== 'undefined' ? self : this);
