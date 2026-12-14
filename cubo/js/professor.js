/* Cubo mágico: o professor.
   Resolve qualquer cubo pelo método das camadas (amarelo em cima, branco embaixo), do jeito que as lições ensinam,
   e explica cada giro em português: o que ele faz com a peça e por que ele vem ali.
   Também resolve uma peça escolhida sem desmontar o que já estava pronto, e monta os desafios.
   Funciona no navegador (window.Professor) e no Node (require). */
(function (root) {
  'use strict';
  const M = root.Modelo || require('./modelo.js');
  const { POS, G, LUGAR, APONTA } = M;

  // ---------------- peças por grupo (chaves com as letras das cores em ordem alfabética) ----------------
  const tem = (k, c) => k.includes(c);
  const BRANCAS_A = M.PECAS.filter((k) => k.length === 2 && tem(k, 'D'));
  const BRANCOS_C = M.PECAS.filter((k) => k.length === 3 && tem(k, 'D'));
  const MEIO = M.PECAS.filter((k) => k.length === 2 && !tem(k, 'D') && !tem(k, 'U'));
  const AMARELAS_A = M.PECAS.filter((k) => k.length === 2 && tem(k, 'U'));
  const AMARELOS_C = M.PECAS.filter((k) => k.length === 3 && tem(k, 'U'));
  function grupo(k) {
    if (k.length === 2) return tem(k, 'D') ? 'cruz' : tem(k, 'U') ? 'arestaAmarela' : 'meio';
    return tem(k, 'D') ? 'canto' : 'cantoAmarelo';
  }

  // ---------------- ajudas ----------------
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const Nome = (k) => cap(M.nomePeca(k));
  const nome = (k) => M.nomePeca(k);
  const ela = (k) => (k.length === 2 ? 'ela' : 'ele');
  const dela = (k) => (k.length === 2 ? 'dela' : 'dele');
  // "na aresta branca e verde", "no canto branco, verde e laranja"
  const na = (k) => (k.length === 2 ? 'na ' : 'no ') + M.nomePeca(k, false);
  const partes = (c) => ({ U: 'amarelas', R: 'laranja', F: 'verdes', D: 'brancas', L: 'vermelhas', B: 'azuis' }[c]);
  const DE_LADO = { UF: 'da frente', UR: 'da direita', UB: 'de trás', UL: 'da esquerda' };
  // pronome de uma lista de peças: ela, ele, elas, eles
  const pron = (l) => (l.length === 1 ? ela(l[0]) : l.every((x) => x.length === 2) ? 'elas' : 'eles');
  // o que aconteceu com as peças prontas das duas primeiras camadas num giro (para as manobras da camada 3)
  const DUAS = () => BRANCAS_A.concat(BRANCOS_C, MEIO);
  function baixo(texto) {
    return (a, d) => {
      const L = DUAS();
      const an = L.filter((x) => M.pieceSolved(a, x)).length, dn = L.filter((x) => M.pieceSolved(d, x)).length;
      if (dn === an) return texto;
      if (dn === L.length) return `${texto} Tudo o que estava pronto embaixo voltou para o lugar.`;
      const n = Math.abs(dn - an);
      if (dn > an) return `${texto} ${n === 1 ? 'Uma peça de baixo volta' : `${n} peças de baixo voltam`} para o lugar.`;
      return `${texto} ${n === 1 ? 'Uma peça pronta de baixo sai' : `${n} peças prontas de baixo saem`} do lugar por um instante; ${n === 1 ? 'ela volta' : 'elas voltam'} antes do fim da manobra.`;
    };
  }
  const lugar = (s, k) => LUGAR[M.locate(s, k)];
  const aponta = (s, k, c) => APONTA[M.faceOfSticker(s, k, c)];
  const IDS = Array.from({ length: 54 }, (_, i) => i);
  const PMAP = {};
  // para onde vai a peça que está em pos depois do giro m
  function destinoPos(m, pos) {
    if (!m) return pos;
    const c = PMAP[m] || (PMAP[m] = {});
    if (c[pos]) return c[pos];
    const t = M.apply(IDS, [m]);
    return (c[pos] = M.POS_OF[t.indexOf(POS[pos].idx[0])]);
  }
  const ROT = ['', 'y', "y'", 'y2'], UU = ['', 'U', "U'", 'U2'], DD = ['', 'D', "D'", 'D2'];
  const achar = (lista, pos, alvo) => lista.find((m) => destinoPos(m, pos) === alvo);
  const rotFrente = (s, cor) => ROT.find((r) => M.center(r ? M.apply(s, [r]) : s, 'F') === cor);
  const frenteCor = (s) => M.corNome(M.center(s, 'F'));
  const isPetala = (s, k) => { const p = M.locate(s, k); return p && p[0] === 'U' && M.faceOfSticker(s, k, 'D') === 'U'; };
  const camadaDe = (m) => { const b = M.BASE[m[0]]; return b ? b : null; };
  const naCamada = (m, pos) => { const b = camadaDe(m); if (!b) return false; const ax = { x: 0, y: 1, z: 2 }[b[0]]; return b[1].includes(POS[pos].p[ax]); };

  // ---------------- etapas ----------------
  const cruzOk = (s) => BRANCAS_A.every((k) => M.pieceSolved(s, k));
  const camada1Ok = (s) => cruzOk(s) && BRANCOS_C.every((k) => M.pieceSolved(s, k));
  const camada2Ok = (s) => camada1Ok(s) && MEIO.every((k) => M.pieceSolved(s, k));
  const cruzAmOk = (s) => camada2Ok(s) && AMARELAS_A.every((k) => M.faceOfSticker(s, k, 'U') === 'U');
  const arestasAmOk = (s) => camada2Ok(s) && AMARELAS_A.every((k) => M.pieceSolved(s, k));
  const noLugar = (s, k) => M.locate(s, k) === M.home(s, k);
  const cantosLugarOk = (s) => arestasAmOk(s) && AMARELOS_C.every((k) => noLugar(s, k));
  const margaridaOk = (s) => BRANCAS_A.every((k) => isPetala(s, k) || M.pieceSolved(s, k));
  const ETAPAS = [
    { id: 'cruz', nome: 'Cruz branca', camada: 1, ok: cruzOk },
    { id: 'cantos', nome: 'Cantos brancos', camada: 1, ok: camada1Ok },
    { id: 'meio', nome: 'Segunda camada', camada: 2, ok: camada2Ok },
    { id: 'cruzAmarela', nome: 'Cruz amarela', camada: 3, ok: cruzAmOk },
    { id: 'arestasAmarelas', nome: 'Arestas amarelas no lugar', camada: 3, ok: arestasAmOk },
    { id: 'cantosLugar', nome: 'Cantos amarelos no lugar', camada: 3, ok: cantosLugarOk },
    { id: 'cantosGirar', nome: 'Girar os cantos amarelos', camada: 3, ok: (s) => M.isSolved(s) },
  ];
  const NOME_ETAPA = { margarida: 'Margarida', cruz: 'Cruz branca', cantos: 'Cantos brancos', meio: 'Segunda camada', cruzAmarela: 'Cruz amarela', arestasAmarelas: 'Arestas amarelas no lugar', cantosLugar: 'Cantos amarelos no lugar', cantosGirar: 'Girar os cantos amarelos', peca: 'Uma peça', devolver: 'Devolver o que saiu' };
  function etapaAtual(s) {
    for (let i = 0; i < ETAPAS.length; i++) if (!ETAPAS[i].ok(s)) return i;
    return ETAPAS.length;
  }
  const orientadoOk = (s) => M.center(s, 'U') === 'U' && M.center(s, 'D') === 'D';
  // deixa o amarelo em cima (só gira o cubo inteiro)
  function normalizar(s) {
    for (const a of ['', 'x', "x'", 'x2', 'z', "z'"]) {
      const t = a ? M.apply(s, [a]) : s;
      if (M.center(t, 'U') === 'U') {
        for (const r of ROT) { const u = r ? M.apply(t, [r]) : t; if (M.center(u, 'F') === 'F') return { s: u, giros: M.parse([a, r].filter(Boolean).join(' ')) }; }
        return { s: t, giros: a ? [a] : [] };
      }
    }
    return { s, giros: [] };
  }

  // ---------------- construtor de passos ----------------
  function Plano(s) { this.s = s.slice(); this.passos = []; this.cur = null; }
  Plano.prototype.passo = function (etapa, titulo, explica, o = {}) {
    this.cur = { etapa, titulo, explica, foco: o.foco || [], destino: o.destino || null, manobra: o.manobra || null, giros: [], inicio: this.s.slice(), aviso: o.aviso || null };
    this.passos.push(this.cur);
    return this.cur;
  };
  // porque pode ser texto ou função (estado antes, estado depois) => texto
  Plano.prototype.g = function (m, porque, extra) {
    for (const mv of M.parse(m)) {
      const antes = this.s;
      this.s = M.apply(this.s, [mv]);
      const txt = typeof porque === 'function' ? porque(antes, this.s) : porque;
      this.cur.giros.push(Object.assign({ m: mv, nome: M.nomeGiro(mv), como: M.comoGiro(mv), porque: txt }, extra || {}));
    }
  };
  Plano.prototype.fim = function (depois) { if (this.cur) { this.cur.depois = typeof depois === 'function' ? depois(this.s) : depois; this.cur.fim = this.s.slice(); } };

  // frase do giro do cubo inteiro
  function porqueRot(motivo) {
    return (a, d) => `Gire o cubo inteiro na mão (o amarelo continua em cima). ${motivo}${/de frente/.test(motivo) ? '' : ` Agora o ${frenteCor(d)} fica de frente.`}`;
  }
  // o que aconteceu com a peça em foco depois de um giro
  function rastro(k, c) {
    return (a, d) => {
      if (M.locate(a, k) === M.locate(d, k) && M.faceOfSticker(a, k, c) === M.faceOfSticker(d, k, c)) return '';
      if (M.pieceSolved(d, k)) return ` ${Nome(k)} encaixou no lugar ${dela(k)}.`;
      return ` ${Nome(k)} fica ${lugar(d, k)}${c ? `, com o ${M.corNome(c)} ${aponta(d, k, c)}` : ''}.`;
    };
  }
  const junta = (...fs) => (a, d) => fs.map((f) => (typeof f === 'function' ? f(a, d) : f)).join('');

  // ================= CAMADA 1: MARGARIDA =================
  // abre espaço no topo: tira a pétala que está em alvoPos
  function liberar(P, alvoPos) {
    for (const u of UU) {
      const t = u ? M.apply(P.s, [u]) : P.s;
      const k = M.keyAt(t, alvoPos);
      if (!(BRANCAS_A.includes(k) && isPetala(t, k))) {
        if (u) {
          const antes = M.keyAt(P.s, alvoPos);
          P.g(u, `Gira o topo para tirar ${nome(antes)} ${DE_LADO[alvoPos]}: o lugar fica livre, e a aresta que vai subir não empurra essa pétala para fora.`);
        }
        return;
      }
    }
  }
  function planoPetala(s, k) {
    const P = new Plano(s);
    const pos = M.locate(s, k), wf = M.faceOfSticker(s, k, 'D');
    const ok = (d) => `Pronto: ${nome(k)} virou pétala, com o branco para cima (${BRANCAS_A.filter((x) => isPetala(d, x) || M.pieceSolved(d, x)).length} de 4).`;
    const sobe = 'sobe para o topo com o branco para cima. Virou pétala!';
    if ('FR FL BR BL'.includes(pos)) {
      P.passo('margarida', `Leve ${nome(k)} para o topo`, `${Nome(k)} está no meio do cubo (${M.entreCentros(s, pos)}). Com um giro só ela sobe com o branco para cima. Antes, o lugar de cima precisa estar sem pétala, senão a pétala que está lá cai.`, { foco: [k] });
      const r = achar(ROT, pos, 'FR');
      P.g(r, porqueRot('A aresta vem para a frente, à direita.'));
      if (M.faceOfSticker(P.s, k, 'D') === 'F') { liberar(P, 'UR'); P.g('R', `Direita sobe: ${nome(k)} ${sobe}`); }
      else { liberar(P, 'UF'); P.g("F'", `Frente para a esquerda: ${nome(k)} ${sobe}`); }
    } else if (pos[0] === 'D') {
      const baixo = wf === 'D';
      P.passo('margarida', `Leve ${nome(k)} para o topo`, baixo ? `${Nome(k)} está embaixo, com o branco para baixo. Duas voltas da frente levam ela para cima já com o branco para cima.` : `${Nome(k)} está embaixo, com o branco virado de lado. Primeiro ela vai para o meio; de lá ela sobe como as outras.`, { foco: [k] });
      const d = achar(DD, pos, 'DF');
      P.g(d, `Gira a base: ${nome(k)} vem para a frente, embaixo. Girar a base agora não estraga nada, porque a margarida fica no topo.`);
      liberar(P, 'UF');
      if (M.faceOfSticker(P.s, k, 'D') === 'D') P.g('F2', `Frente 2 vezes: ${nome(k)} vai de baixo para cima, com o branco para cima. Virou pétala!`);
      else {
        P.g("F'", `Frente para a esquerda: ${nome(k)} sai de baixo e vai para o meio, à direita, com o branco olhando para você.`);
        liberar(P, 'UR');
        P.g('R', `Direita sobe: ${nome(k)} ${sobe}`);
      }
    } else {
      P.passo('margarida', `Desvire ${nome(k)}`, `${Nome(k)} já está no topo, mas com o branco de lado. Você tira ela do topo e coloca de novo, agora com o branco para cima.`, { foco: [k] });
      const u = achar(UU, pos, 'UF');
      P.g(u, `Gira o topo: ${nome(k)} vem para a frente. Girar o topo não estraga as pétalas: elas só andam em roda.`);
      P.g('F', `Frente para a direita: ${nome(k)} sai do topo e desce para o meio, à direita, com o branco olhando para você.`);
      liberar(P, 'UR');
      P.g('R', `Direita sobe: ${nome(k)} volta para o topo, agora com o branco para cima. Virou pétala!`);
    }
    P.fim(ok);
    return P;
  }
  function passoMargarida(P) {
    const cands = BRANCAS_A.filter((k) => !isPetala(P.s, k) && !M.pieceSolved(P.s, k));
    let best = null;
    for (const k of cands) {
      const t = planoPetala(P.s, k);
      const n = t.passos[0].giros.length + (t.passos[0].giros.some((g) => M.isRot(g.m)) ? 0.5 : 0);
      if (!best || n < best.n) best = { t, n };
    }
    P.passos.push(...best.t.passos); P.s = best.t.s; P.cur = best.t.cur;
  }

  // ================= CAMADA 1: CRUZ BRANCA =================
  function passoDescer(P) {
    let best = null;
    for (const r of ROT) {
      const t = r ? M.apply(P.s, [r]) : P.s;
      const c = M.center(t, 'F');
      const k = M.pieceKey(['D', c]);
      if (!isPetala(t, k)) continue;
      const u = achar(UU, M.locate(t, k), 'UF');
      const n = (r ? 1 : 0) + (u ? 1 : 0);
      if (!best || n < best.n) best = { r, u, k, n, c };
    }
    const { r, u, k, c } = best;
    P.passo('cruz', `Desça ${nome(k)}`, `A cor de lado da pétala (${M.corNome(c, true)}) precisa ficar em cima do centro ${M.corNome(c)}. Só então ela desce: assim ela já cai no lugar certo, colada no centro da mesma cor.`, { foco: [k], destino: k });
    P.g(r, porqueRot(`Assim o centro ${M.corNome(c)} fica de frente para você.`));
    P.g(u, `Gira o topo até ${nome(k)} ficar em cima do centro ${M.corNome(c)}: as duas partes ${partes(c)} formam uma listra na frente.`);
    P.g('F2', `Frente 2 vezes: a pétala desce e encaixa embaixo, com o branco para baixo.`);
    P.fim((d) => `Pronto: ${nome(k)} está no lugar (${BRANCAS_A.filter((x) => M.pieceSolved(d, x)).length} de 4 da cruz).`);
  }

  // ---------------- busca: coloca uma peça sem desmontar as protegidas ----------------
  const BUSCA_GIROS = ['U', "U'", 'U2', 'R', "R'", 'R2', 'F', "F'", 'F2', 'L', "L'", 'L2', 'D', "D'", 'D2'];
  const TAB = {}; // distância de cada adesivo até o adesivo alvo
  function tabela(alvo) {
    if (TAB[alvo]) return TAB[alvo];
    const dist = new Array(54).fill(-1);
    dist[alvo] = 0;
    let fila = [alvo];
    while (fila.length) {
      const nx = [];
      for (const i of fila) for (const m of BUSCA_GIROS) { const j = M.FULL[m][i]; if (dist[j] < 0) { dist[j] = dist[i] + 1; nx.push(j); } }
      fila = nx;
    }
    return (TAB[alvo] = dist);
  }
  const OPOSTA = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' };
  // acompanha um adesivo de cada peça: o adesivo diz onde a peça está e como está virada
  function buscar(s, pecas, limite = 9, orcamento = 400000) {
    const segue = pecas.map((k) => { const pos = M.locate(s, k); return POS[pos].idx.find((i) => s[i] === k[0]); });
    const alvo = pecas.map((k) => { const h = M.home(s, k); return POS[h].idx.find((i) => M.center(s, G[i].f) === k[0]); });
    const tabs = alvo.map(tabela);
    const h = (st) => { let m = 0; for (let j = 0; j < st.length; j++) { const v = tabs[j][st[j]]; if (v > m) m = v; } return m; };
    let nos = 0;
    const caminho = [];
    function dfs(st, g, lim, ult) {
      const hv = h(st);
      if (hv === 0) return true;
      if (g + hv > lim) return false;
      if (++nos > orcamento) throw new Error('orcamento');
      for (const m of BUSCA_GIROS) {
        const f = m[0];
        if (ult && (f === ult || (OPOSTA[f] === ult && 'DLB'.includes(f) === false && 'URF'.includes(ult) === false))) continue;
        const ns = st.map((i) => M.FULL[m][i]);
        caminho.push(m);
        if (dfs(ns, g + 1, lim, f)) return true;
        caminho.pop();
      }
      return false;
    }
    try {
      for (let lim = h(segue); lim <= limite; lim++) { caminho.length = 0; if (dfs(segue, 0, lim, '')) return caminho.slice(); }
    } catch (e) { return null; }
    return null;
  }
  // explica giro a giro uma sequência achada pela busca
  function narrarBusca(P, k, giros, protegidas, corRef) {
    let s = P.s;
    const estados = [s];
    for (const m of giros) { s = M.apply(s, [m]); estados.push(s); }
    const nomes = (l) => M.listaE(l.map(nome));
    const volta = (l) => (l.length > 1 ? 'voltam' : 'volta');
    const sai = (l) => (l.length > 1 ? 'saem' : 'sai');
    giros.forEach((m, j) => {
      const a = estados[j], d = estados[j + 1];
      const saiu = protegidas.filter((x) => M.pieceSolved(a, x) && !M.pieceSolved(d, x));
      const voltou = protegidas.filter((x) => !M.pieceSolved(a, x) && M.pieceSolved(d, x));
      const moveu = M.locate(a, k) !== M.locate(d, k) || M.faceOfSticker(a, k, corRef) !== M.faceOfSticker(d, k, corRef);
      const pronto = M.pieceSolved(d, k);
      const G1 = cap(M.nomeGiro(m));
      let txt;
      if (pronto) {
        txt = `${G1}: ${nome(k)} encaixa no lugar, com o ${M.corNome(corRef)} ${aponta(d, k, corRef)}.`;
        if (voltou.length) txt += ` E ${nomes(voltou)} ${volta(voltou)} para o lugar.`;
      } else if (voltou.length) {
        txt = `${G1}: ${nomes(voltou)} ${volta(voltou)} para o lugar, para não deixar o branco bagunçado.`;
        if (moveu) txt += ` ${Nome(k)} fica ${lugar(d, k)}.`;
      } else if (moveu) {
        const prox = giros[j + 1];
        const proxVolta = prox ? protegidas.filter((x) => !M.pieceSolved(d, x) && M.pieceSolved(M.apply(d, [prox]), x)) : [];
        const saiDoCaminho = prox && proxVolta.length && naCamada(prox, M.locate(a, k)) && !naCamada(prox, M.locate(d, k));
        if (saiDoCaminho) txt = `${G1}: ${nome(k)} sai do caminho e fica ${lugar(d, k)}. Assim o próximo giro devolve ${nomes(proxVolta)} sem levar ${ela(k)} junto.`;
        else txt = `${G1}: ${nome(k)} vai para ${lugar(d, k).replace(/^no /, 'o ').replace(/^embaixo/, 'baixo')}, com o ${M.corNome(corRef)} ${aponta(d, k, corRef)}.`;
        if (saiu.length) txt += ` ${cap(nomes(saiu))} ${sai(saiu)} do lugar por um instante; ${pron(saiu)} ${volta(saiu)} já já.`;
      } else if (saiu.length) {
        // giro da base (ou de outra camada) que mexe só nas peças prontas: para que serve?
        let jv = -1;
        for (let t = j + 1; t < giros.length && jv < 0; t++) if (saiu.every((x) => M.pieceSolved(estados[t + 1], x))) jv = t;
        const desceuAntes = jv > 0 && M.locate(estados[jv], k)[0] === 'D' && M.locate(a, k)[0] !== 'D';
        if (m[0] === 'D' && desceuAntes) txt = `${G1}: a base gira junto com ${nomes(saiu)}. Assim o lugar ${dela(k)} fica bem embaixo de onde ${ela(k)} vai descer. ${cap(pron(saiu))} ${volta(saiu)} no fim.`;
        else txt = `${G1}: tira ${nomes(saiu)} do caminho dos próximos giros, por um instante; ${pron(saiu)} ${volta(saiu)} já já.`;
      } else txt = `${G1}: ajeita o cubo para o próximo giro.`;
      P.g(m, txt);
    });
  }
  function passoArestaDireta(P, k, protegidas) {
    const extra = protegidas.filter((x) => M.pieceSolved(P.s, x));
    let giros = buscar(P.s, [k].concat(extra), 9, 300000);
    let prot = extra;
    if (!giros) {
      prot = extra.filter((x) => BRANCAS_A.includes(x));
      giros = buscar(P.s, [k].concat(prot), 10, 1500000);
    }
    if (!giros) return false;
    const pos = M.locate(P.s, k);
    P.passo('cruz', `Coloque ${nome(k)} direto no lugar`, `${Nome(k)} está ${LUGAR[pos]}, com o branco ${aponta(P.s, k, 'D')}. O lugar dela é embaixo, ${M.entreCentros(P.s, M.home(P.s, k))}. ${prot.length ? 'Como já tem peça branca no lugar, ela vai direto, e o que sair do lugar no caminho volta antes do fim.' : ''}`.trim(), { foco: [k], destino: k });
    narrarBusca(P, k, giros, prot, 'D');
    P.fim(`Pronto: ${nome(k)} está no lugar, com o branco para baixo.`);
    return true;
  }
  function etapaCruz(P, max) {
    const inicio = BRANCAS_A.filter((k) => M.pieceSolved(P.s, k)).length;
    let guard = 0;
    if (inicio > 0) {
      // já tem peça da cruz no lugar: as outras vão direto, sem desmontar as prontas
      while (!cruzOk(P.s) && guard++ < 8 && P.passos.length < max) {
        const falta = BRANCAS_A.filter((k) => !M.pieceSolved(P.s, k));
        const k = falta.sort((a, b) => custoAresta(P.s, a) - custoAresta(P.s, b))[0];
        if (!passoArestaDireta(P, k, BRANCAS_A.filter((x) => x !== k))) break;
      }
      if (cruzOk(P.s)) return;
    }
    while (!cruzOk(P.s) && guard++ < 30 && P.passos.length < max) {
      if (!margaridaOk(P.s)) passoMargarida(P);
      else passoDescer(P);
    }
  }
  function custoAresta(s, k) {
    const pos = M.locate(s, k);
    return pos[0] === 'U' ? 1 : pos[0] === 'D' ? 2 : 1.5;
  }

  // ================= CAMADA 1: CANTOS BRANCOS =================
  const SX = ['R', 'U', "R'", "U'"];
  function manobraCanto(P, k, vezes, modo) {
    for (let r = 1; r <= vezes; r++) {
      const ult = r === vezes;
      P.g('R', junta(r === 1 && modo !== 'tirar' ? 'Direita sobe: a coluna da direita sobe, e o lugar do canto (embaixo, na frente à direita) sobe junto.' : 'Direita sobe: a coluna da direita sobe.', rastro(k, 'D')), { rep: r, reps: vezes });
      P.g('U', junta('Topo para a esquerda: com a coluna levantada, o topo gira.', rastro(k, 'D')), { rep: r, reps: vezes });
      P.g("R'", junta('Direita desce: a coluna volta para baixo, para não deixar o branco bagunçado.', rastro(k, 'D')), { rep: r, reps: vezes });
      P.g("U'", (a, d) => {
        let t = 'Topo para a direita: o topo volta para onde estava.' + rastro(k, 'D')(a, d);
        if (modo !== 'tirar' && !ult) t += ` Fim da ${r}ª vez: ainda não encaixou, continue.`;
        if (modo === 'tirar') t += ` ${Nome(k)} saiu de baixo.`;
        return t;
      }, { rep: r, reps: vezes });
    }
  }
  function planoCanto(P, k) {
    let pos = M.locate(P.s, k);
    if (pos[0] === 'D') {
      const casa = M.home(P.s, k);
      P.passo('cantos', `Tire ${nome(k)} de baixo`, pos === casa ? `${Nome(k)} já está no lugar dele, mas girado: o branco não está para baixo. A manobra do canto uma vez tira ele dali e leva para o topo. Depois ele desce certo.` : `${Nome(k)} está embaixo, mas no lugar de outro canto. A manobra do canto uma vez tira ele dali e leva para o topo. Depois você coloca no lugar certo.`, { foco: [k], manobra: { nome: 'Manobra do canto', vezes: 1 } });
      P.g(achar(ROT, pos, 'DFR'), porqueRot('O canto preso fica na frente, à direita, embaixo.'));
      manobraCanto(P, k, 1, 'tirar');
      P.fim(`${Nome(k)} agora está ${lugar(P.s, k)}. Falta colocar no lugar.`);
      pos = M.locate(P.s, k);
    }
    const casa = M.home(P.s, k);
    const r = achar(ROT, casa, 'DFR');
    const t = r ? M.apply(P.s, [r]) : P.s;
    const u = achar(UU, M.locate(t, k), 'UFR');
    const t2 = u ? M.apply(t, [u]) : t;
    let vezes = 1, x = M.apply(t2, SX);
    while (!M.pieceSolved(x, k) && vezes < 6) { x = M.apply(x, SX); vezes++; }
    const wf = M.faceOfSticker(t2, k, 'D');
    const quando = { R: 'Com o branco virado para a direita, 1 vez basta.', U: 'Com o branco para cima, são 3 vezes.', F: 'Com o branco virado para a frente, são 5 vezes.' }[wf] || '';
    P.passo('cantos', `Coloque ${nome(k)} no lugar`, `O lugar dele é embaixo, ${M.entreCentros(P.s, casa)}. Deixe esse lugar na frente à direita, traga o canto para cima dele e repita a manobra do canto (sobe, vai, desce, volta) até ele descer com o branco para baixo. ${quando}`, { foco: [k], destino: k, manobra: { nome: 'Manobra do canto', vezes } });
    P.g(r, porqueRot(`O lugar do canto (embaixo, ${M.entreCentros(P.s, casa).replace('entre os centros ', 'entre ')}) fica na frente, à direita.`));
    P.g(u, (a, d) => `Gira o topo: ${nome(k)} fica bem em cima do lugar dele, com o branco ${aponta(d, k, 'D')}.`);
    manobraCanto(P, k, vezes);
    P.fim((d) => `Pronto: ${nome(k)} está no lugar, com o branco para baixo (${BRANCOS_C.filter((c) => M.pieceSolved(d, c)).length} de 4 cantos).`);
  }
  function etapaCantos(P, max, alvos) {
    let guard = 0;
    const lista = alvos || BRANCOS_C;
    while (lista.some((k) => !M.pieceSolved(P.s, k)) && guard++ < 16 && P.passos.length < max) {
      const falta = lista.filter((k) => !M.pieceSolved(P.s, k));
      const cima = falta.filter((k) => M.locate(P.s, k)[0] === 'U');
      const k = (cima.length ? cima : falta).sort((a, b) => custoCanto(P.s, a) - custoCanto(P.s, b))[0];
      planoCanto(P, k);
    }
  }
  function custoCanto(s, k) {
    const pos = M.locate(s, k);
    if (pos[0] === 'D') return 10;
    const r = achar(ROT, M.home(s, k), 'DFR');
    const t = r ? M.apply(s, [r]) : s;
    const u = achar(UU, M.locate(t, k), 'UFR');
    const wf = M.faceOfSticker(u ? M.apply(t, [u]) : t, k, 'D');
    return (r ? 1 : 0) + (u ? 1 : 0) + { R: 4, U: 12, F: 20 }[wf];
  }

  // ================= CAMADA 2: ARESTAS DO MEIO =================
  // "para a direita": U R U' R' U' F' U F (tira o canto branco, junta com a aresta e devolve os dois juntos)
  // a aresta de baixo, na frente, sai e volta nas manobras do meio
  function arestaDeBaixo(s) {
    const ab = M.keyAt(s, 'DF');
    const branca = BRANCAS_A.includes(ab) && M.pieceSolved(s, ab);
    return { sai: branca ? 'A aresta branca de baixo' : `${Nome(ab)}, que está embaixo,`, volta: branca ? 'a aresta branca' : nome(ab), desce: camada1Ok(s) ? ', para não deixar o branco bagunçado' : ' para baixo' };
  }
  function manobraDireita(P, k, modo) {
    const canto = M.keyAt(P.s, 'DFR');
    const nk = nome(k), nc = nome(canto);
    const ins = modo !== 'tirar';
    const B = arestaDeBaixo(P.s);
    const R = (t) => junta(t, (a, d) => (t.includes(nk) ? '' : rastro(k)(a, d)));
    P.g('U', R(ins ? `Topo para a esquerda: ${nk} sai da frente, para não descer junto com a direita.` : 'Topo para a esquerda: começa a manobra "para a direita".'), { parte: 1 });
    P.g('R', R(`Direita sobe: ${nc} sai de baixo e sobe para o topo.`), { parte: 1 });
    P.g("U'", R(ins ? `Topo para a direita: ${nk} volta para a frente.` : 'Topo para a direita.'), { parte: 1 });
    P.g("R'", R(`Direita desce: a coluna volta${B.desce}. ${cap(nc)} fica no topo${ins ? `, colado ${na(k)}` : ''}.`), { parte: 1 });
    P.g("U'", R(ins ? 'Topo para a direita: leva o canto e a aresta juntos para a direita, longe da frente.' : 'Topo para a direita: leva o canto para longe da frente.'), { parte: 2 });
    P.g("F'", R(`Frente para a esquerda: abre a frente. ${B.sai} sai do lugar por um instante; ela volta no último giro.`), { parte: 2 });
    P.g('U', R(ins ? 'Topo para a esquerda: traz o par (canto e aresta) de volta, bem em cima do lugar.' : 'Topo para a esquerda: traz o canto de volta para cima do lugar dele.'), { parte: 2 });
    P.g('F', R(ins ? `Frente para a direita: fecha a frente. O par desce junto e encaixa, e ${B.volta} volta para baixo.` : `Frente para a direita: fecha a frente. O canto volta para baixo e ${B.volta} também.`), { parte: 2 });
  }
  // "para a esquerda": U' L' U L U F U' F' (o espelho)
  function manobraEsquerda(P, k) {
    const canto = M.keyAt(P.s, 'DFL');
    const nk = nome(k), nc = nome(canto);
    const B = arestaDeBaixo(P.s);
    const R = (t) => junta(t, (a, d) => (t.includes(nk) ? '' : rastro(k)(a, d)));
    P.g("U'", R(`Topo para a direita: ${nk} sai da frente, para não descer junto com a esquerda.`), { parte: 1 });
    P.g("L'", R(`Esquerda sobe: ${nc} sai de baixo e sobe para o topo.`), { parte: 1 });
    P.g('U', R(`Topo para a esquerda: ${nk} volta para a frente.`), { parte: 1 });
    P.g('L', R(`Esquerda desce: a coluna volta${B.desce}. ${cap(nc)} fica no topo, colado ${na(k)}.`), { parte: 1 });
    P.g('U', R('Topo para a esquerda: leva o canto e a aresta juntos para a esquerda, longe da frente.'), { parte: 2 });
    P.g('F', R(`Frente para a direita: abre a frente. ${B.sai} sai do lugar por um instante; ela volta no último giro.`), { parte: 2 });
    P.g("U'", R('Topo para a direita: traz o par (canto e aresta) de volta, bem em cima do lugar.'), { parte: 2 });
    P.g("F'", R(`Frente para a esquerda: fecha a frente. O par desce junto e encaixa, e ${B.volta} volta para baixo.`), { parte: 2 });
  }
  // aresta do meio presa embaixo (só acontece antes da camada 1 ficar pronta): sobe para o topo com meia volta
  function tirarDeBaixo(P, k) {
    const pos = M.locate(P.s, k);
    const lado = POS[pos].idx.find((i) => G[i].f !== 'D');
    const corLado = M.center(P.s, G[lado].f);
    const r = rotFrente(P.s, corLado);
    const C = BRANCAS_A.concat(BRANCOS_C, MEIO).filter((x) => x !== k);
    const prontas = (t) => C.filter((x) => M.pieceSolved(t, x));
    P.passo('meio', `Tire ${nome(k)} de baixo`, `${Nome(k)} está ${LUGAR[pos]}, na fileira de baixo. As peças do meio só entram no lugar vindo do topo, então primeiro ${ela(k)} sobe: meia volta na frente leva ${ela(k)} para cima.`, { foco: [k] });
    P.g(r, porqueRot(`${cap(ela(k))} fica embaixo, na frente.`));
    P.g('F2', (a, d) => {
      const sai = prontas(a).filter((x) => !M.pieceSolved(d, x)).length;
      return `Meia volta na frente: ${nome(k)} sai de baixo e vai para o topo.${sai ? ` ${sai === 1 ? 'Uma peça pronta sai' : `${sai} peças prontas saem`} junto e ${sai === 1 ? 'volta' : 'voltam'} logo depois.` : ''}`;
    });
    P.fim(`${Nome(k)} agora está ${lugar(P.s, k)}. Agora dá para encaixar no meio.`);
    // canto branco que estava pronto e saiu volta agora (antes de encaixar a peça, porque a manobra do canto mexe no meio)
    const ini = P.passos.length;
    const cs = BRANCOS_C.filter((x) => M.pieceSolved(P.passos[ini - 1].inicio, x) && !M.pieceSolved(P.s, x));
    if (cs.length) {
      etapaCantos(P, 400, cs);
      P.passos.slice(ini).forEach((p) => { p.etapa = 'devolver'; p.explica = 'Na meia volta, um canto branco pronto saiu do lugar. Ele volta agora, antes de encaixar a peça. ' + p.explica; });
    }
  }
  function planoMeio(P, k) {
    let pos = M.locate(P.s, k);
    if (pos[0] === 'D') { tirarDeBaixo(P, k); pos = M.locate(P.s, k); }
    if (pos[0] !== 'U') {
      const certo = pos === M.home(P.s, k);
      P.passo('meio', `Tire ${nome(k)} do meio`, certo ? `${Nome(k)} está no lugar dela, mas de cabeça para baixo: as cores não batem com os centros. A manobra "para a direita" troca ela por uma peça de cima; ela sobe e depois volta virada do jeito certo.` : `${Nome(k)} está no meio, mas no lugar de outra peça. A manobra "para a direita" troca ela por uma peça de cima; ela sobe e depois você coloca no lugar certo.`, { foco: [k], manobra: { nome: 'Para a direita', vezes: 1 } });
      P.g(achar(ROT, pos, 'FR'), porqueRot('A aresta presa fica na frente, à direita.'));
      manobraDireita(P, k, 'tirar');
      P.fim(`${Nome(k)} agora está ${lugar(P.s, k)}. Falta colocar no lugar.`);
    }
    pos = M.locate(P.s, k);
    const ladoF = POS[pos].idx.find((i) => G[i].f !== 'U');
    const corLado = P.s[ladoF], corCima = P.s[POS[pos].idx.find((i) => G[i].f === 'U')];
    const r = rotFrente(P.s, corLado);
    const t = r ? M.apply(P.s, [r]) : P.s;
    const u = achar(UU, M.locate(t, k), 'UF');
    const t2 = u ? M.apply(t, [u]) : t;
    const dir = M.center(t2, 'R') === corCima ? 'direita' : 'esquerda';
    P.passo('meio', `Coloque ${nome(k)} no meio`, `A cor de lado dela (${M.corNome(corLado, true)}) combina com o centro ${M.corNome(corLado)}. A cor de cima (${M.corNome(corCima, true)}) diz para onde ela vai: o centro ${M.corNome(corCima)} fica à ${dir}. Por isso ela vai para a ${dir}.`, { foco: [k], destino: k, manobra: { nome: dir === 'direita' ? 'Para a direita' : 'Para a esquerda', vezes: 1 } });
    P.g(r, porqueRot(`O centro ${M.corNome(corLado)} fica de frente para você.`));
    P.g(u, `Gira o topo: ${nome(k)} fica em cima do centro ${M.corNome(corLado)}. As duas partes ${partes(corLado)} formam uma listra na frente.`);
    if (dir === 'direita') manobraDireita(P, k); else manobraEsquerda(P, k);
    P.fim((d) => `Pronto: ${nome(k)} está no meio, no lugar dela (${MEIO.filter((x) => M.pieceSolved(d, x)).length} de 4).`);
  }
  function etapaMeio(P, max, alvos) {
    let guard = 0;
    const lista = alvos || MEIO;
    while (lista.some((k) => !M.pieceSolved(P.s, k)) && guard++ < 16 && P.passos.length < max) {
      const falta = lista.filter((k) => !M.pieceSolved(P.s, k));
      const cima = falta.filter((k) => M.locate(P.s, k)[0] === 'U');
      const k = (cima.length ? cima : falta).sort((a, b) => custoMeio(P.s, a) - custoMeio(P.s, b))[0];
      planoMeio(P, k);
    }
  }
  function custoMeio(s, k) {
    const pos = M.locate(s, k);
    if (pos[0] !== 'U') return 20;
    const ladoF = POS[pos].idx.find((i) => G[i].f !== 'U');
    const r = rotFrente(s, s[ladoF]);
    const t = r ? M.apply(s, [r]) : s;
    return (r ? 1 : 0) + (achar(UU, M.locate(t, k), 'UF') ? 1 : 0);
  }

  // ================= CAMADA 3 =================
  const ALG_CRUZ = ['F', 'R', 'U', "R'", "U'", "F'"];
  function padraoCruz(s) {
    return ['UB', 'UL', 'UR', 'UF'].filter((p) => s[M.stickerOn(p, 'U')] === M.center(s, 'U'));
  }
  function manobraCruz(P) {
    const foco = AMARELAS_A;
    P.g('F', baixo('Frente para a direita: abre a frente, para a manobra do canto mexer nas peças de cima.'));
    P.g('R', baixo('Direita sobe (manobra do canto: sobe).'));
    P.g('U', baixo('Topo para a esquerda (manobra do canto: vai).'));
    P.g("R'", baixo('Direita desce (manobra do canto: desce).'));
    P.g("U'", baixo('Topo para a direita (manobra do canto: volta). As arestas de cima trocaram de lugar.'));
    P.g("F'", (a, d) => baixo('Frente para a esquerda: fecha a frente.')(a, d) + ` Agora ${padraoCruz(d).length} arestas amarelas estão com o amarelo para cima.`);
    return foco;
  }
  function etapaCruzAmarela(P, max) {
    let guard = 0;
    while (!cruzAmOk(P.s) && guard++ < 6 && P.passos.length < max) {
      const pad = padraoCruz(P.s);
      const foco = AMARELAS_A;
      if (pad.length === 0) {
        P.passo('cruzAmarela', 'Cruz amarela: caso do ponto', 'No topo, só o centro está amarelo (um ponto). Faça a manobra da cruz uma vez, de qualquer posição: aparece um L amarelo.', { foco, manobra: { nome: 'Manobra da cruz', vezes: 1 } });
        manobraCruz(P);
      } else {
        const linha = (pad.includes('UL') && pad.includes('UR')) || (pad.includes('UF') && pad.includes('UB'));
        if (linha) {
          const u = UU.find((x) => { const t = x ? M.apply(P.s, [x]) : P.s; const p = padraoCruz(t); return p.includes('UL') && p.includes('UR'); });
          P.passo('cruzAmarela', 'Cruz amarela: caso da linha', 'As arestas amarelas formam uma linha com o centro. Deixe a linha deitada (da esquerda para a direita) e faça a manobra da cruz uma vez: a cruz fecha.', { foco, manobra: { nome: 'Manobra da cruz', vezes: 1 } });
          P.g(u, 'Gira o topo: a linha amarela fica deitada, da esquerda para a direita.');
        } else {
          const u = UU.find((x) => { const t = x ? M.apply(P.s, [x]) : P.s; const p = padraoCruz(t); return p.includes('UB') && p.includes('UL'); });
          P.passo('cruzAmarela', 'Cruz amarela: caso do L', 'As arestas amarelas formam um L com o centro. Deixe o L apontando para trás e para a esquerda, como os ponteiros de um relógio marcando 9 horas. A manobra transforma o L numa linha deitada.', { foco, manobra: { nome: 'Manobra da cruz', vezes: 1 } });
          P.g(u, 'Gira o topo: o L fica apontando para trás e para a esquerda (9 horas).');
        }
        manobraCruz(P);
      }
      P.fim((d) => (cruzAmOk(d) ? 'Pronto: cruz amarela no topo!' : `Agora o topo mostra ${padraoCruz(d).length === 2 ? ((padraoCruz(d).includes('UL') && padraoCruz(d).includes('UR')) || (padraoCruz(d).includes('UF') && padraoCruz(d).includes('UB')) ? 'uma linha' : 'um L') : 'um ponto'}. Continue.`));
    }
  }
  const ALG_ARESTAS = ['R', 'U', "R'", 'U', 'R', 'U2', "R'"];
  const certasAm = (s) => ['UF', 'UR', 'UB', 'UL'].filter((p) => { const i = POS[p].idx.find((j) => G[j].f !== 'U'); return s[i] === M.center(s, G[i].f); });
  function etapaArestasAmarelas(P, max) {
    let guard = 0;
    while (!arestasAmOk(P.s) && guard++ < 6 && P.passos.length < max) {
      let melhor = null;
      for (const u of UU) {
        const t = u ? M.apply(P.s, [u]) : P.s;
        const c = certasAm(t);
        if (c.length === 4) { melhor = { u, c, fim: true }; break; }
        if (c.length === 2) {
          const viz = !((c.includes('UF') && c.includes('UB')) || (c.includes('UL') && c.includes('UR')));
          if (!melhor || (viz && !melhor.viz)) melhor = { u, c, viz };
        }
      }
      const foco = AMARELAS_A;
      if (melhor.fim) {
        P.passo('arestasAmarelas', 'Acerte as arestas amarelas', 'Girando só o topo, as quatro arestas amarelas combinam com os centros.', { foco });
        P.g(melhor.u, 'Gira o topo: cada aresta amarela fica em cima do centro da mesma cor.');
      } else if (melhor.viz) {
        const t = melhor.u ? M.apply(P.s, [melhor.u]) : P.s;
        const r = ROT.find((x) => { const t2 = x ? M.apply(t, [x]) : t; const c2 = certasAm(t2); return c2.includes('UB') && c2.includes('UR'); });
        P.passo('arestasAmarelas', 'Arestas amarelas: duas vizinhas certas', 'Gire o topo até duas arestas amarelas combinarem com os centros. Elas são vizinhas: deixe uma atrás e a outra à direita (girando o cubo inteiro, não o topo). A manobra troca as outras duas.', { foco, manobra: { nome: 'Manobra das arestas', vezes: 1 } });
        P.g(melhor.u, (a, d) => `Gira o topo: ${M.listaE(certasAm(d).map((p) => nome(M.keyAt(d, p))))} combinam com os centros.`);
        P.g(r, porqueRot('As duas arestas certas ficam atrás e à direita.'));
        manobraArestas(P);
      } else {
        P.passo('arestasAmarelas', 'Arestas amarelas: duas opostas certas', 'As duas arestas que combinam com os centros estão uma de frente para a outra. Faça a manobra das arestas uma vez: elas viram vizinhas.', { foco, manobra: { nome: 'Manobra das arestas', vezes: 1 } });
        P.g(melhor.u, 'Gira o topo: duas arestas amarelas opostas combinam com os centros.');
        manobraArestas(P);
      }
      P.fim((d) => (arestasAmOk(d) ? 'Pronto: as quatro arestas amarelas estão no lugar.' : 'Agora as arestas certas são vizinhas. Continue.'));
    }
  }
  function manobraArestas(P) {
    const tx = ['Direita sobe: começa a manobra das arestas. A direita vai subir e descer duas vezes, com o topo girando no meio.', 'Topo para a esquerda.', 'Direita desce.', 'Topo para a esquerda.', 'Direita sobe.', 'Topo 2 vezes.', 'Direita desce: fim da manobra. Três arestas de cima trocaram de lugar.'];
    ALG_ARESTAS.forEach((m, j) => P.g(m, baixo(tx[j])));
    const fecha = UU.find((x) => { const t = x ? M.apply(P.s, [x]) : P.s; return certasAm(t).length === 4; });
    if (fecha) P.g(fecha, 'Gira o topo: as arestas amarelas encaixam com os centros.');
  }
  const ALG_CANTOS = ['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L'];
  function etapaCantosLugar(P, max) {
    let guard = 0;
    while (!cantosLugarOk(P.s) && guard++ < 6 && P.passos.length < max) {
      const certos = AMARELOS_C.filter((k) => noLugar(P.s, k));
      if (certos.length) {
        const k = certos[0];
        const r = achar(ROT, M.locate(P.s, k), 'UFR');
        P.passo('cantosLugar', 'Cantos amarelos no lugar', `${Nome(k)} já está no lugar certo (mesmo girado): ele tem as cores dos três centros em volta dele. Deixe ele na frente à direita, em cima. A manobra deixa ele parado e roda os outros três cantos de lugar.`, { foco: [k].concat(AMARELOS_C.filter((x) => x !== k)), manobra: { nome: 'Manobra dos cantos', vezes: 1 } });
        P.g(r, porqueRot(`${Nome(k)} fica na frente, à direita, em cima.`));
      } else {
        P.passo('cantosLugar', 'Cantos amarelos: nenhum no lugar', 'Nenhum canto amarelo está no lugar ainda. Faça a manobra dos cantos uma vez de qualquer posição: um deles vai cair no lugar.', { foco: AMARELOS_C, manobra: { nome: 'Manobra dos cantos', vezes: 1 } });
      }
      const tx = ['Topo para a esquerda: começa a manobra dos cantos. O canto da frente à direita vai ficar parado; os outros três rodam.', 'Direita sobe.', 'Topo para a direita.', 'Esquerda sobe.', 'Topo para a esquerda.', 'Direita desce.', 'Topo para a direita.', 'Esquerda desce: fim da manobra. Os três outros cantos de cima rodaram de lugar.'];
      ALG_CANTOS.forEach((m, j) => P.g(m, baixo(tx[j])));
      P.fim((d) => (cantosLugarOk(d) ? 'Pronto: os quatro cantos amarelos estão no lugar (alguns ainda girados).' : 'Ainda falta: repita com o canto que está no lugar.'));
    }
  }
  const ALG_GIRAR = ["R'", "D'", 'R', 'D'];
  function etapaCantosGirar(P, max) {
    if (M.isSolved(P.s)) return;
    const torto = (s) => s[M.stickerOn('UFR', 'U')] !== M.center(s, 'U');
    const tortos = (s) => ['UFR', 'UFL', 'UBR', 'UBL'].filter((p) => s[M.stickerOn(p, 'U')] !== M.center(s, 'U'));
    let primeiro = true, guard = 0;
    while (tortos(P.s).length && guard++ < 6 && P.passos.length < max) {
      const k = M.keyAt(P.s, primeiro ? tortos(P.s)[0] : 'UFR');
      let r = '', u = '';
      if (primeiro) r = achar(ROT, tortos(P.s)[0], 'UFR');
      else if (!torto(P.s)) u = UU.find((x) => x && torto(M.apply(P.s, [x])));
      const alvo = M.keyAt(r ? M.apply(P.s, [r]) : u ? M.apply(P.s, [u]) : P.s, 'UFR');
      let t = r ? M.apply(P.s, [r]) : u ? M.apply(P.s, [u]) : P.s, vezes = 0;
      while (torto(t) && vezes < 6) { t = M.apply(t, ALG_GIRAR); vezes++; }
      P.passo('cantosGirar', primeiro ? 'Gire os cantos amarelos' : `Gire ${nome(alvo)}`, primeiro ? `Os cantos já estão no lugar; falta girar cada um para o amarelo ficar em cima. Segure o cubo com um canto torcido na frente à direita, em cima, e repita "direita desce, base para a esquerda, direita sobe, base para a direita" até o amarelo dele ficar para cima (sempre em pares: 2 ou 4 vezes). A parte de baixo vai bagunçar: é normal, ela volta sozinha no final. Daqui em diante não gire o cubo inteiro; para trazer o próximo canto, gire só o topo.` : `Gire só o topo para trazer o próximo canto torcido para a frente à direita, e repita a mesma manobra até o amarelo dele ficar para cima (2 ou 4 vezes).`, { foco: [alvo], manobra: { nome: 'Manobra de girar', vezes }, aviso: 'A parte de baixo vai parecer bagunçada: é normal. Não gire o cubo inteiro agora.' });
      if (r) P.g(r, porqueRot(`${Nome(alvo)} fica na frente, à direita, em cima.`));
      if (u) P.g(u, `Gira só o topo (não o cubo inteiro): ${nome(alvo)} vem para a frente, à direita. A parte de baixo continua como está, e isso é de propósito.`);
      for (let v = 1; v <= vezes; v++) {
        P.g("R'", 'Direita desce.', { rep: v, reps: vezes });
        P.g("D'", 'Base para a esquerda.', { rep: v, reps: vezes });
        P.g('R', 'Direita sobe.', { rep: v, reps: vezes });
        P.g('D', (a, d) => (v === vezes ? `Base para a direita: o amarelo ${nome(alvo).replace(/^o /, 'do ')} ficou para cima.`
          : v % 2 ? `Base para a direita. Fim da ${v}ª vez: o canto amarelo desceu por um instante e um canto branco subiu no lugar dele. Faça de novo: ele volta.`
            : `Base para a direita. Fim da ${v}ª vez: o canto amarelo voltou, girado um terço de volta. O amarelo ainda não está para cima: mais 2 vezes.`), { rep: v, reps: vezes });
      }
      primeiro = false;
      P.fim((d) => { const n = tortos(d).length; return n ? `Pronto: ${nome(alvo)} está com o amarelo em cima. ${n === 1 ? 'Falta 1 canto' : `Faltam ${n} cantos`}.` : 'Todos os cantos estão com o amarelo para cima.'; });
    }
    if (!tortos(P.s).length && !M.isSolved(P.s)) {
      const u = UU.find((x) => x && M.isSolved(M.apply(P.s, [x])));
      P.passo('cantosGirar', 'Último giro', 'Todos os cantos estão com o amarelo para cima. Agora é só girar o topo para as cores baterem com os centros.', { foco: AMARELOS_C.concat(AMARELAS_A) });
      P.g(u, 'Gira o topo: as cores batem com os centros. Cubo resolvido!');
      P.fim('Cubo resolvido!');
    }
  }

  // ================= planejar =================
  const ALVO_ETAPA = { margarida: 0, cruz: 0, camada1: 1, cantos: 1, camada2: 2, meio: 2, cruzAmarela: 3, arestasAmarelas: 4, cantosLugar: 5, camada3: 6, tudo: 6 };
  // devolve { passos, s (estado final), ok }
  function planejar(s0, ate = 'tudo', o = {}) {
    const max = o.max || 400;
    const P = new Plano(s0);
    if (!orientadoOk(P.s)) return { passos: [], s: P.s, ok: false, erro: 'orientacao' };
    const fim = ALVO_ETAPA[ate] != null ? ALVO_ETAPA[ate] : 6;
    if (ate === 'margarida') {
      let guard = 0;
      while (!margaridaOk(P.s) && guard++ < 10 && P.passos.length < max) passoMargarida(P);
      return { passos: P.passos, s: P.s, ok: margaridaOk(P.s) };
    }
    const fns = [etapaCruz, (p, m) => etapaCantos(p, m), (p, m) => etapaMeio(p, m), etapaCruzAmarela, etapaArestasAmarelas, etapaCantosLugar, etapaCantosGirar];
    for (let e = 0; e <= fim; e++) {
      if (P.passos.length >= max) break;
      if (!ETAPAS[e].ok(P.s)) fns[e](P, max);
      if (!ETAPAS[e].ok(P.s) && P.passos.length < max) return { passos: P.passos, s: P.s, ok: false, erro: 'etapa ' + ETAPAS[e].id };
    }
    return { passos: P.passos, s: P.s, ok: P.passos.length >= max || ETAPAS[fim].ok(P.s) };
  }

  // no cubo de verdade: se os passos deixaram o cubo virado, o último passo volta o verde para a frente.
  // Assim o cubo guardado e o cubo na mão ficam iguais ao jeito de sempre (amarelo em cima, verde de frente).
  function voltarFrente(r) {
    if (!r || !r.passos || !r.passos.length || M.isSolved(r.s)) return r;
    const rot = rotFrente(r.s, 'F');
    if (!rot) return r;
    const P = new Plano(r.s);
    const ult = r.passos[r.passos.length - 1];
    P.passo(ult.etapa, 'Volte o verde para a frente', 'Durante os passos o cubo foi girado inteiro na mão. Agora gire de volta para segurar do jeito de sempre: amarelo em cima, verde de frente. Nenhuma peça sai do lugar.', { foco: ult.foco && ult.foco.length <= 2 ? ult.foco.slice() : [] });
    P.g(rot, 'Gire o cubo inteiro na mão (o amarelo continua em cima). O verde volta para a frente, que é o jeito que o app espera o cubo da próxima vez.');
    P.fim('O cubo está de novo com o amarelo em cima e o verde de frente.');
    return Object.assign({}, r, { passos: r.passos.concat(P.passos), s: P.s });
  }

  // ================= uma peça escolhida =================
  // resolve só a peça k, sem desmontar o que já estava pronto (o que sair no caminho volta)
  function planejarPeca(s0, k) {
    const P = new Plano(s0);
    if (!orientadoOk(P.s)) return { passos: [], s: P.s, ok: false, erro: 'orientacao' };
    if (M.pieceSolved(P.s, k)) return { passos: [], s: P.s, ok: true, jaPronta: true };
    const gr = grupo(k);
    const prontasAntes = BRANCAS_A.concat(BRANCOS_C, MEIO).filter((x) => x !== k && M.pieceSolved(P.s, x));
    if (gr === 'cruz') {
      if (!passoArestaDireta(P, k, BRANCAS_A.concat(BRANCOS_C, MEIO).filter((x) => x !== k))) return { passos: P.passos, s: P.s, ok: false };
    } else if (gr === 'canto') {
      planoCanto(P, k);
    } else if (gr === 'meio') {
      planoMeio(P, k);
    } else {
      // peça amarela: só fica certa junto com as outras da última camada
      const aviso = !camada2Ok(P.s);
      if (aviso) {
        const r = planejar(P.s, 'camada2');
        r.passos.forEach((p) => (p.foco = p.foco.length ? p.foco : [k]));
        P.passos.push(...r.passos); P.s = r.s;
      }
      let guard = 0;
      const fns = [etapaCruzAmarela, etapaArestasAmarelas, etapaCantosLugar, etapaCantosGirar];
      for (let e = 3; e < 7 && guard++ < 10; e++) {
        if (M.pieceSolved(P.s, k) && (gr === 'arestaAmarela' ? e > 4 : M.isSolved(P.s))) break;
        if (!ETAPAS[e].ok(P.s)) fns[e - 3](P, 400);
      }
      P.passos.forEach((p) => { if (!p.foco.includes(k)) p.foco = [k].concat(p.foco); });
      return { passos: P.passos, s: P.s, ok: M.pieceSolved(P.s, k), grupoAmarelo: true, antes: aviso };
    }
    // o que estava pronto e saiu do lugar volta agora
    const sairam = prontasAntes.filter((x) => !M.pieceSolved(P.s, x));
    if (sairam.length) {
      const ini = P.passos.length;
      const ca = sairam.filter((x) => BRANCAS_A.includes(x));
      ca.forEach((x) => passoArestaDireta(P, x, prontasAntes.filter((y) => y !== x).concat([k])));
      etapaCantos(P, 400, sairam.filter((x) => BRANCOS_C.includes(x)));
      etapaMeio(P, 400, sairam.filter((x) => MEIO.includes(x)));
      P.passos.slice(ini).forEach((p) => { p.etapa = 'devolver'; p.explica = 'Para encaixar a peça, outra peça pronta saiu do lugar. Agora ela volta. ' + p.explica; });
    }
    return { passos: P.passos, s: P.s, ok: M.pieceSolved(P.s, k) && prontasAntes.every((x) => M.pieceSolved(P.s, x)) };
  }

  // ================= dica =================
  function dica(s) {
    const r = planejar(s, 'tudo', { max: 1 });
    return r.passos[0] || null;
  }

  // ================= desafios =================
  // cada desafio: um cubo com tudo pronto até uma etapa, menos a peça do desafio
  function sorteio(seed) {
    let x = (seed >>> 0) || 1;
    return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  }
  const DESAFIOS = [
    { id: 'petala', titulo: 'Faça uma pétala', grupo: 'margarida', nivel: 1 },
    { id: 'margarida', titulo: 'Monte a margarida', grupo: 'margarida', nivel: 1 },
    { id: 'cruz1', titulo: 'Desça uma pétala para a cruz', grupo: 'cruz', nivel: 1 },
    { id: 'arestaCruz', titulo: 'Coloque a última aresta da cruz', grupo: 'cruz', nivel: 2 },
    { id: 'canto', titulo: 'Coloque um canto branco', grupo: 'canto', nivel: 2 },
    { id: 'cantoPreso', titulo: 'Solte um canto preso', grupo: 'canto', nivel: 3 },
    { id: 'meio', titulo: 'Coloque uma aresta do meio', grupo: 'meio', nivel: 3 },
    { id: 'meioPresa', titulo: 'Solte uma aresta presa no meio', grupo: 'meio', nivel: 4 },
    { id: 'cruzAmarela', titulo: 'Faça a cruz amarela', grupo: 'amarela', nivel: 4 },
    { id: 'arestasAmarelas', titulo: 'Acerte as arestas amarelas', grupo: 'amarela', nivel: 5 },
    { id: 'cantosLugar', titulo: 'Coloque os cantos amarelos no lugar', grupo: 'amarela', nivel: 5 },
    { id: 'cantosGirar', titulo: 'Gire os cantos amarelos', grupo: 'amarela', nivel: 5 },
  ];
  function aplicarPlano(s, passos) { let t = s; for (const p of passos) t = M.apply(t, p.giros.map((g) => g.m)); return t; }
  function montarDesafio(id, seed = Date.now()) {
    const rnd = sorteio(seed);
    for (let tent = 0; tent < 60; tent++) {
      let s = M.apply(M.solved(), M.scramble(25, rnd));
      const ate = (etapa) => { const r = planejar(s, etapa); s = r.s; return r.ok; };
      // volta o cubo para o verde de frente, sem mexer em nada
      const frente = () => { const r = rotFrente(s, 'F'); if (r) s = M.apply(s, [r]); };
      let alvo = null, meta = null, texto = '';
      if (id === 'petala' || id === 'margarida') {
        if (id === 'petala') {
          const r = planejar(s, 'margarida', { max: 2 });
          if (r.passos.length < 2) continue;
          s = aplicarPlano(s, r.passos.slice(0, 1)); frente();
          const falta = BRANCAS_A.filter((k) => !isPetala(s, k) && !M.pieceSolved(s, k));
          if (!falta.length) continue;
          alvo = falta[(rnd() * falta.length) | 0];
          meta = { tipo: 'petala', peca: alvo };
          texto = `Leve ${nome(alvo)} para o topo, com o branco para cima, sem derrubar as pétalas que já estão lá.`;
        } else { frente(); if (margaridaOk(s)) continue; meta = { tipo: 'margarida' }; texto = 'Monte a margarida: as quatro arestas brancas no topo, com o branco para cima, em volta do centro amarelo.'; }
      } else if (id === 'cruz1') {
        const r = planejar(s, 'margarida'); s = r.s; frente();
        alvo = M.pieceKey(['D', 'F']);
        if (!isPetala(s, alvo)) continue;
        meta = { tipo: 'peca', peca: alvo };
        texto = `A margarida está pronta. Desça ${nome(alvo)} para o lugar dela, embaixo, colada no centro verde.`;
      } else if (id === 'arestaCruz') {
        if (!ate('cruz')) continue;
        frente();
        alvo = BRANCAS_A[(rnd() * 4) | 0];
        // tira a aresta do lugar com giros que não mexem nas outras
        const pos = M.home(s, alvo);
        const tiro = { DF: ['F', "F'", 'F2'], DR: ['R', "R'", 'R2'], DL: ['L', "L'", 'L2'], DB: ['B', "B'", 'B2'] }[pos];
        s = M.apply(s, [tiro[(rnd() * 3) | 0], UU[1 + ((rnd() * 3) | 0)]]);
        meta = { tipo: 'peca', peca: alvo, protegidas: BRANCAS_A.filter((x) => x !== alvo) };
        texto = `Três arestas da cruz já estão no lugar. Coloque ${nome(alvo)} no lugar dela sem tirar as outras.`;
      } else if (id === 'canto' || id === 'cantoPreso') {
        if (!ate('cruz')) continue;
        const prontos = [];
        const ordemC = BRANCOS_C.slice().sort(() => rnd() - 0.5);
        alvo = ordemC[3];
        let falhou = false;
        for (const k of ordemC.slice(0, 3)) { const r = planejarPeca(s, k); if (!r.ok) { falhou = true; break; } s = r.s; prontos.push(k); }
        if (falhou) continue;
        frente();
        const pos = M.locate(s, alvo);
        if (id === 'canto' && (pos[0] !== 'U')) continue;
        if (id === 'cantoPreso' && (pos[0] !== 'D' || M.pieceSolved(s, alvo))) continue;
        meta = { tipo: 'peca', peca: alvo, protegidas: BRANCAS_A.concat(prontos) };
        texto = id === 'canto' ? `A cruz e três cantos já estão prontos. Coloque ${nome(alvo)} no lugar, com o branco para baixo.` : `${Nome(alvo)} está preso embaixo, no lugar errado ou girado. Tire ele de lá e coloque no lugar certo, sem desmontar o resto.`;
      } else if (id === 'meio' || id === 'meioPresa') {
        if (!ate('camada1')) continue;
        const ordemM = MEIO.slice().sort(() => rnd() - 0.5);
        alvo = ordemM[3];
        let falhou = false;
        for (const k of ordemM.slice(0, 3)) { const r = planejarPeca(s, k); if (!r.ok) { falhou = true; break; } s = r.s; }
        if (falhou) continue;
        frente();
        const pos = M.locate(s, alvo);
        if (id === 'meio' && pos[0] !== 'U') continue;
        if (id === 'meioPresa' && (pos[0] === 'U' || M.pieceSolved(s, alvo))) continue;
        meta = { tipo: 'peca', peca: alvo, protegidas: BRANCAS_A.concat(BRANCOS_C, ordemM.slice(0, 3)) };
        texto = id === 'meio' ? `A camada branca e três arestas do meio estão prontas. Coloque ${nome(alvo)} no lugar dela.` : `${Nome(alvo)} está presa no meio, no lugar errado ou de cabeça para baixo. Tire e coloque certo, sem desmontar o branco.`;
      } else {
        const antes = { cruzAmarela: 'camada2', arestasAmarelas: 'cruzAmarela', cantosLugar: 'arestasAmarelas', cantosGirar: 'cantosLugar' }[id];
        if (!ate(antes)) continue;
        frente();
        const okFn = { cruzAmarela: cruzAmOk, arestasAmarelas: arestasAmOk, cantosLugar: cantosLugarOk, cantosGirar: M.isSolved }[id];
        if (okFn(s)) continue;
        meta = { tipo: 'etapa', etapa: id };
        texto = { cruzAmarela: 'As duas primeiras camadas estão prontas. Faça a cruz amarela no topo.', arestasAmarelas: 'A cruz amarela está pronta. Acerte as arestas amarelas com os centros.', cantosLugar: 'Coloque os quatro cantos amarelos no lugar (podem ficar girados).', cantosGirar: 'Os cantos estão no lugar. Gire cada um até o cubo ficar resolvido.' }[id];
      }
      const sol = metaPlano(s, meta);
      if (!sol || !sol.ok || !sol.passos.length) continue;
      return { id, estado: s, meta, texto, alvo, plano: sol, minimo: sol.passos.reduce((n, p) => n + p.giros.reduce((a, g) => a + (/2$/.test(g.m) ? 2 : 1), 0), 0) };
    }
    return null;
  }
  function metaPlano(s, meta) {
    if (meta.tipo === 'margarida') return planejar(s, 'margarida');
    if (meta.tipo === 'petala') {
      const P = planoPetala(s, meta.peca);
      return { passos: P.passos, s: P.s, ok: isPetala(P.s, meta.peca) };
    }
    if (meta.tipo === 'peca') return planejarPeca(s, meta.peca);
    return planejar(s, meta.etapa);
  }
  function desafioOk(s, meta) {
    if (meta.tipo === 'margarida') return margaridaOk(s);
    if (meta.tipo === 'petala') return isPetala(s, meta.peca);
    if (meta.tipo === 'peca') return M.pieceSolved(s, meta.peca) && (meta.protegidas || []).every((x) => M.pieceSolved(s, x));
    return { cruzAmarela: cruzAmOk, arestasAmarelas: arestasAmOk, cantosLugar: cantosLugarOk, cantosGirar: M.isSolved }[meta.etapa](s);
  }

  // ---------------- cenários das lições ----------------
  // acha, num cubo embaralhado (sempre o mesmo para a mesma semente), um passo do tipo pedido
  const CENARIOS = {
    petalaMeio: (p) => p.etapa === 'margarida' && /no meio do cubo/.test(p.explica) && p.giros.length <= 2,
    petalaBaixo: (p) => p.etapa === 'margarida' && /com o branco para baixo/.test(p.explica),
    petalaLado: (p) => p.etapa === 'margarida' && /branco virado de lado/.test(p.explica),
    petalaVirada: (p) => p.etapa === 'margarida' && /^Desvire/.test(p.titulo),
    liberar: (p) => p.etapa === 'margarida' && p.giros.some((g) => /para tirar/.test(g.porque)) && p.giros.length <= 3,
    descer: (p) => p.etapa === 'cruz' && /^Desça/.test(p.titulo) && p.giros.length === 3,
    cantoDireita: (p) => p.etapa === 'cantos' && /^Coloque/.test(p.titulo) && p.manobra && p.manobra.vezes === 1,
    cantoCima: (p) => p.etapa === 'cantos' && /^Coloque/.test(p.titulo) && p.manobra && p.manobra.vezes === 3,
    cantoFrente: (p) => p.etapa === 'cantos' && /^Coloque/.test(p.titulo) && p.manobra && p.manobra.vezes === 5,
    cantoPreso: (p) => p.etapa === 'cantos' && /^Tire/.test(p.titulo),
    meioDireita: (p) => p.etapa === 'meio' && /^Coloque/.test(p.titulo) && p.manobra && p.manobra.nome === 'Para a direita',
    meioEsquerda: (p) => p.etapa === 'meio' && /^Coloque/.test(p.titulo) && p.manobra && p.manobra.nome === 'Para a esquerda',
    meioPresa: (p) => p.etapa === 'meio' && /^Tire/.test(p.titulo),
    cruzPonto: (p) => /caso do ponto/.test(p.titulo),
    cruzL: (p) => /caso do L/.test(p.titulo),
    cruzLinha: (p) => /caso da linha/.test(p.titulo),
    arestasVizinhas: (p) => /duas vizinhas/.test(p.titulo),
    arestasOpostas: (p) => /duas opostas/.test(p.titulo),
    cantosLugar: (p) => p.etapa === 'cantosLugar' && p.titulo === 'Cantos amarelos no lugar',
    cantosNenhum: (p) => p.etapa === 'cantosLugar' && /nenhum/.test(p.titulo),
    cantosGirar: (p) => p.etapa === 'cantosGirar' && p.titulo === 'Gire os cantos amarelos' && p.manobra && p.manobra.vezes <= 4,
    ultimo: (p) => p.titulo === 'Último giro',
  };
  function cenario(tipo, seed = 1) {
    const teste = CENARIOS[tipo];
    if (!teste) return null;
    for (let t = 0; t < 400; t++) {
      const sd = seed + t;
      const s = M.apply(M.solved(), M.scramble(25, sorteio(sd * 2654435761)));
      const r = planejar(s, 'tudo');
      const p = r.passos.find(teste);
      if (p) {
        // começa com o verde de frente quando o passo começa girando o cubo inteiro
        return { estado: p.inicio.slice(), passo: p, seed: sd };
      }
    }
    return null;
  }

  // ---------------- peça tocada no cubo ----------------
  function pecaDoAdesivo(s, i) {
    const pos = M.POS_OF[i];
    if (POS[pos].tipo === 'centro') return null;
    return M.keyAt(s, pos);
  }
  function descreverPeca(s, k) {
    const pos = M.locate(s, k), casa = M.home(s, k);
    const certo = M.pieceSolved(s, k);
    const g = grupo(k);
    const camada = { cruz: 'da camada 1 (a cruz branca)', canto: 'da camada 1 (os cantos brancos)', meio: 'da camada 2 (o meio)', arestaAmarela: 'da camada 3 (o amarelo)', cantoAmarelo: 'da camada 3 (o amarelo)' }[g];
    if (certo) return `${Nome(k)} já está no lugar, ${M.entreCentros(s, casa)}. Ela é ${camada}.`.replace('Ela é', ela(k) === 'ele' ? 'Ele é' : 'Ela é');
    return `${Nome(k)} está ${LUGAR[pos]}. O lugar ${k.length === 3 ? 'dele' : 'dela'} é ${LUGAR[casa]}, ${M.entreCentros(s, casa)}. ${ela(k) === 'ele' ? 'Ele' : 'Ela'} é ${camada}.`;
  }

  const api = {
    BRANCAS_A, BRANCOS_C, MEIO, AMARELAS_A, AMARELOS_C, ETAPAS, NOME_ETAPA, DESAFIOS,
    voltarFrente, grupo, isPetala, margaridaOk, cruzOk, camada1Ok, camada2Ok, cruzAmOk, arestasAmOk, cantosLugarOk, orientadoOk, normalizar,
    etapaAtual, planejar, planejarPeca, dica, montarDesafio, desafioOk, metaPlano, pecaDoAdesivo, descreverPeca, buscar, sorteio, aplicarPlano,
    cenario, CENARIOS: Object.keys(CENARIOS),
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Professor = api;
})(typeof self !== 'undefined' ? self : this);
