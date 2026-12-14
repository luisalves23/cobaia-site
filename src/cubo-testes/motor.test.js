/* Testes do motor do cubo (modelo + professor), sem dependências.
   Rodar:  node src/cubo-testes/motor.test.js          (1.000 cubos)
           N=10000 node src/cubo-testes/motor.test.js  (10.000 cubos)  */
'use strict';
const path = require('path');
const M = require(path.join(__dirname, '../../cubo/js/modelo.js'));
const P = require(path.join(__dirname, '../../cubo/js/professor.js'));

const N = +process.env.N || 1000;
let falhas = 0, checks = 0;
function ok(cond, msg, extra) {
  checks++;
  if (!cond) {
    falhas++;
    if (falhas <= 25) console.error('FALHOU:', msg, extra !== undefined ? JSON.stringify(extra).slice(0, 400) : '');
  }
}
const rnd = P.sorteio(20261213);
const embaralhar = (n = 25) => M.apply(M.solved(), M.scramble(n, rnd));
const RUIM = /undefined|null|NaN|\[object|\s{2,}|\s[.,;:]|\.\.(?!\.)|^\s|\s$/;
function textosOk(passos, ctx) {
  for (const p of passos) {
    for (const t of [p.titulo, p.explica, p.depois]) ok(typeof t === 'string' && t.length > 0 && !RUIM.test(t), 'texto do passo ' + ctx, t);
    ok(p.giros.length > 0 || p.etapa === 'cantosGirar', 'passo sem giros ' + ctx, p.titulo);
    for (const g of p.giros) {
      ok(M.FULL[g.m], 'giro válido ' + ctx, g.m);
      ok(typeof g.nome === 'string' && g.nome && !RUIM.test(g.nome), 'nome do giro ' + ctx, g);
      ok(typeof g.porque === 'string' && g.porque.length > 8 && !RUIM.test(g.porque), 'porque do giro ' + ctx, g.porque);
    }
  }
}
function coerente(s0, passos, ctx) {
  let s = s0;
  for (const p of passos) {
    ok(p.inicio.join('') === s.join(''), 'início do passo bate com o fim do anterior ' + ctx, p.titulo);
    s = M.apply(s, p.giros.map((g) => g.m));
    ok(p.fim && p.fim.join('') === s.join(''), 'fim do passo bate com os giros ' + ctx, p.titulo);
  }
  return s;
}

// ---------------- 1. modelo ----------------
(function modelo() {
  for (let i = 0; i < 300; i++) {
    const sc = M.scramble(25, rnd);
    const s = M.apply(M.solved(), sc);
    ok(M.isSolved(M.apply(s, M.invert(sc))), 'invert desfaz o embaralhamento');
    ok(M.validar(s).length === 0, 'cubo embaralhado é válido', M.validar(s));
  }
  const s = M.solved();
  const troca = s.slice(); [troca[M.stickerOn('UFR', 'U')], troca[M.stickerOn('UFR', 'R')]] = [troca[M.stickerOn('UFR', 'R')], troca[M.stickerOn('UFR', 'U')]];
  ok(M.validar(troca).length > 0, 'detecta canto com cores trocadas');
  const um = s.slice(); um[0] = 'R';
  ok(M.validar(um)[0].tipo === 'contagem', 'detecta um quadradinho errado');
  const flip = s.slice(); [flip[M.stickerOn('UF', 'U')], flip[M.stickerOn('UF', 'F')]] = [flip[M.stickerOn('UF', 'F')], flip[M.stickerOn('UF', 'U')]];
  ok(M.validar(flip).some((e) => e.tipo === 'aresta'), 'detecta aresta virada');
  const vazio = s.slice(); vazio[10] = null;
  ok(M.validar(vazio)[0].tipo === 'falta', 'detecta quadradinho sem cor');
  ok(M.nomePeca(M.pieceKey(['D', 'F'])) === 'a aresta branca e verde', 'nome da aresta', M.nomePeca(M.pieceKey(['D', 'F'])));
  ok(M.nomePeca(M.pieceKey(['D', 'F', 'R'])) === 'o canto branco, verde e laranja', 'nome do canto', M.nomePeca(M.pieceKey(['D', 'F', 'R'])));
  // normalizar: qualquer posição do cubo na mão volta para amarelo em cima e verde de frente
  for (let i = 0; i < 100; i++) {
    const rot = [['', 'x', "x'", 'x2', 'z', "z'"][i % 6], ['', 'y', "y'", 'y2'][(i / 6 | 0) % 4]].filter(Boolean);
    const t = M.apply(embaralhar(), rot);
    const n = P.normalizar(t).s;
    ok(M.center(n, 'U') === 'U' && M.center(n, 'F') === 'F', 'normalizar deixa amarelo em cima e verde de frente');
  }
})();

// ---------------- 2. resolver o cubo inteiro (e as camadas) ----------------
const tempos = [];
let giros = 0, passos = 0, maxGiros = 0;
(function inteiro() {
  for (let i = 0; i < N; i++) {
    const s0 = embaralhar();
    const t0 = process.hrtime.bigint();
    const r = P.planejar(s0, 'tudo');
    tempos.push(Number(process.hrtime.bigint() - t0) / 1e6);
    ok(r.ok, 'resolve o cubo inteiro', { i, erro: r.erro });
    ok(M.isSolved(r.s), 'estado final resolvido', i);
    const fim = coerente(s0, r.passos, 'tudo #' + i);
    ok(M.isSolved(fim), 'aplicando todos os giros o cubo fica resolvido', i);
    if (i < 400) textosOk(r.passos, 'tudo #' + i);
    // o que fica pronto não se desfaz no fim de cada passo (menos ao girar os cantos amarelos, que bagunça a base de propósito)
    let feito = -1;
    for (const p of r.passos) {
      if (p.etapa === 'cantosGirar') break;
      const e = P.etapaAtual(p.fim);
      ok(e >= feito, 'etapa pronta não se desfaz', { i, passo: p.titulo, e, feito });
      feito = Math.max(feito, e);
    }
    const n = r.passos.reduce((a, p) => a + p.giros.length, 0);
    giros += n; passos += r.passos.length; maxGiros = Math.max(maxGiros, n);
  }
})();
(function camadas() {
  const alvo = { camada1: P.camada1Ok, camada2: P.camada2Ok, camada3: M.isSolved, cruz: P.cruzOk, margarida: P.margaridaOk };
  for (let i = 0; i < Math.min(N, 2000); i++) {
    const s0 = embaralhar();
    for (const ate of Object.keys(alvo)) {
      const r = P.planejar(s0, ate);
      ok(r.ok && alvo[ate](r.s), 'resolve até ' + ate, { i, erro: r.erro });
      coerente(s0, r.passos, ate + ' #' + i);
    }
  }
})();
// a partir de cubos meio montados (cruz pronta, camada 1 pronta...), continuar até o fim
(function continuar() {
  for (let i = 0; i < Math.min(N, 1000); i++) {
    let s = embaralhar();
    const ate = ['cruz', 'camada1', 'camada2', 'cruzAmarela', 'arestasAmarelas', 'cantosLugar'][i % 6];
    s = P.planejar(s, ate).s;
    // gira o cubo inteiro para outra face ficar de frente
    s = M.apply(s, [['', 'y', "y'", 'y2'][i % 4]].filter(Boolean));
    const r = P.planejar(s, 'tudo');
    ok(r.ok && M.isSolved(r.s), 'continua a partir de ' + ate, i);
  }
})();

// ---------------- 3. uma peça escolhida ----------------
(function umaPeca() {
  let n = 0;
  for (let i = 0; i < Math.min(N, 1500); i++) {
    let s = embaralhar();
    const nivel = i % 4; // 0: nada pronto, 1: cruz pronta, 2: camada 1 pronta, 3: camada 2 pronta
    if (nivel) s = P.planejar(s, ['', 'cruz', 'camada1', 'camada2'][nivel]).s;
    // às vezes, algumas peças a mais prontas
    const grupos = [P.BRANCAS_A, P.BRANCOS_C, P.MEIO, P.AMARELAS_A, P.AMARELOS_C];
    const g = grupos[Math.min(nivel + (i % 2), 4)];
    const k = g[(rnd() * g.length) | 0];
    const prontas = P.BRANCAS_A.concat(P.BRANCOS_C, P.MEIO).filter((x) => x !== k && M.pieceSolved(s, x));
    const r = P.planejarPeca(s, k);
    n++;
    ok(r.ok, 'resolve a peça escolhida', { i, k, nivel });
    ok(M.pieceSolved(r.s, k), 'a peça escolhida fica no lugar', { i, k });
    if (!r.grupoAmarelo) ok(prontas.every((x) => M.pieceSolved(r.s, x)), 'o que estava pronto continua pronto', { i, k, nivel });
    coerente(s, r.passos, 'peça #' + i);
    if (i < 400) textosOk(r.passos, 'peça #' + i);
    for (const p of r.passos) ok(p.foco.includes(k) || p.etapa === 'devolver', 'a peça escolhida fica em destaque', { i, k, passo: p.titulo });
  }
})();

// ---------------- 4. desafios ----------------
(function desafios() {
  for (const d of P.DESAFIOS) {
    for (let seed = 1; seed <= 25; seed++) {
      const x = P.montarDesafio(d.id, seed * 7919);
      ok(!!x, 'monta o desafio ' + d.id, seed);
      if (!x) continue;
      ok(!P.desafioOk(x.estado, x.meta), 'desafio começa sem estar resolvido ' + d.id, seed);
      ok(M.center(x.estado, 'U') === 'U' && M.center(x.estado, 'F') === 'F', 'desafio começa com amarelo em cima e verde de frente ' + d.id);
      const fim = coerente(x.estado, x.plano.passos, 'desafio ' + d.id);
      ok(P.desafioOk(fim, x.meta), 'a resolução explicada resolve o desafio ' + d.id, seed);
      ok(typeof x.texto === 'string' && x.texto.length > 20 && !RUIM.test(x.texto), 'texto do desafio ' + d.id, x.texto);
      textosOk(x.plano.passos, 'desafio ' + d.id);
    }
  }
})();

// ---------------- 5. dica e peça tocada ----------------
(function dicas() {
  for (let i = 0; i < 300; i++) {
    const s = embaralhar();
    const d = P.dica(s);
    ok(d && d.giros.length > 0, 'dica tem giros', i);
    const k = P.pecaDoAdesivo(s, [0, 1, 2, 3, 5, 6, 7, 8][i % 8] + 9 * (i % 6));
    ok(k && M.PECAS.includes(k), 'adesivo tocado vira peça', i);
    ok(!RUIM.test(P.descreverPeca(s, k)), 'descrição da peça', P.descreverPeca(s, k));
  }
  ok(P.pecaDoAdesivo(M.solved(), 4) === null, 'centro não é peça escolhível');
})();

// ---------------- 6. no cubo de verdade, o passo a passo termina com o verde de frente ----------------
(function verdeDeFrente() {
  for (let i = 0; i < Math.min(N, 1000); i++) {
    const s0 = embaralhar();
    const ate = ['camada1', 'camada2', 'tudo', 'cruz'][i % 4];
    const r = P.voltarFrente(P.planejar(s0, ate));
    const fim = coerente(s0, r.passos, 'verde ' + ate + ' #' + i);
    ok(fim.join('') === r.s.join(''), 'estado final bate com os giros', i);
    ok(M.isSolved(fim) || M.center(fim, 'F') === 'F', 'termina com o verde de frente ' + ate, i);
    const alvo = { camada1: P.camada1Ok, camada2: P.camada2Ok, tudo: M.isSolved, cruz: P.cruzOk }[ate];
    ok(alvo(fim), 'continua pronto depois de voltar o verde ' + ate, i);
    if (i < 200) textosOk(r.passos, 'verde #' + i);
    const k = [P.BRANCAS_A, P.BRANCOS_C, P.MEIO][i % 3][i % 4];
    const rp = P.voltarFrente(P.planejarPeca(s0, k));
    const fp = coerente(s0, rp.passos, 'verde peça #' + i);
    ok(M.pieceSolved(fp, k) && M.center(fp, 'F') === 'F', 'peça no lugar e verde de frente', { i, k });
  }
})();

tempos.sort((a, b) => a - b);
const media = tempos.reduce((a, b) => a + b, 0) / tempos.length;
console.log(`cubos resolvidos: ${N}; média ${(giros / N).toFixed(1)} giros e ${(passos / N).toFixed(1)} passos por cubo; máximo ${maxGiros} giros`);
console.log(`tempo para planejar: média ${media.toFixed(1)} ms, 99% abaixo de ${tempos[Math.floor(tempos.length * 0.99)].toFixed(1)} ms, pior ${tempos[tempos.length - 1].toFixed(1)} ms`);
console.log(`${checks} conferências, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
