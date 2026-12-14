/* Testes da separação de cores da câmera, com leituras simuladas (luz amarelada, sombra, ruído, logotipo no centro branco).
   Isto confere a matemática; a prova de verdade é ler um cubo real pela câmera.
   Rodar: node src/cubo-testes/cores.test.js */
'use strict';
const path = require('path');
const M = require(path.join(__dirname, '../../cubo/js/modelo.js'));
const P = require(path.join(__dirname, '../../cubo/js/professor.js'));
const C = require(path.join(__dirname, '../../cubo/js/camera.js'));

const rnd = P.sorteio(77);
const BASE = { D: [236, 236, 232], U: [246, 212, 24], R: [255, 112, 22], L: [204, 26, 42], F: [22, 160, 84], B: [22, 72, 192] };
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
function simular(s, luz) {
  const am = [];
  for (let f = 0; f < 6; f++) {
    const brilho = luz.brilho[0] + rnd() * (luz.brilho[1] - luz.brilho[0]);
    for (let k = 0; k < 9; k++) {
      const i = f * 9 + k;
      const sombra = 1 - luz.gradiente * ((k % 3) / 2);
      let rgb = BASE[s[i]].map((v, j) => v * luz.tom[j] * brilho * sombra + (rnd() - 0.5) * 2 * luz.ruido);
      if (s[i] === 'D' && k === 4 && luz.logo) rgb = [120, 110, 100];
      am.push(rgb.map(clamp));
    }
  }
  return am;
}
const LUZES = [
  { nome: 'luz branca', tom: [1, 1, 1], brilho: [0.85, 1], gradiente: 0.1, ruido: 6, logo: false },
  { nome: 'luz amarelada', tom: [1.08, 0.95, 0.72], brilho: [0.75, 1], gradiente: 0.15, ruido: 8, logo: true },
  { nome: 'pouca luz', tom: [1, 0.97, 0.9], brilho: [0.45, 0.65], gradiente: 0.2, ruido: 10, logo: true },
  { nome: 'luz azulada', tom: [0.9, 0.98, 1.1], brilho: [0.8, 1], gradiente: 0.15, ruido: 8, logo: true },
];
let falhas = 0;
for (const luz of LUZES) {
  let certos = 0, cubosCertos = 0;
  const N = 400;
  for (let n = 0; n < N; n++) {
    const s = M.apply(M.solved(), M.scramble(25, rnd));
    const out = C.classificarCubo(simular(s, luz));
    const c = out.filter((x, i) => x === s[i]).length;
    certos += c;
    if (c === 54) cubosCertos++;
  }
  const taxa = cubosCertos / N;
  console.log(`${luz.nome}: ${(100 * certos / (N * 54)).toFixed(2)}% dos quadradinhos, ${(100 * taxa).toFixed(1)}% dos cubos sem nenhum erro`);
  if (taxa < 0.95) { falhas++; console.error('FALHOU: menos de 95% dos cubos lidos sem erro com ' + luz.nome); }
}
// face mostrada girada: o conserto acha qual face foi
let girosOk = 0;
for (let n = 0; n < 200; n++) {
  const s = M.apply(M.solved(), M.scramble(25, rnd));
  const f = 'URFDLB'[n % 6];
  const t = C.girarFace(s, f, 1 + (n % 3));
  const r = C.consertarGiros(t);
  if (r.giradas && r.giradas.length === 1 && r.giradas[0] === f && r.s.join('') === s.join('')) girosOk++;
}
console.log(`face girada consertada: ${girosOk} de 200`);
if (girosOk < 190) { falhas++; console.error('FALHOU: conserto de face girada'); }
// húngaro: confere com força bruta em matrizes pequenas
for (let n = 0; n < 200; n++) {
  const k = 5, Cm = Array.from({ length: k }, () => Array.from({ length: k }, () => Math.round(rnd() * 100)));
  const r = C.hungaro(Cm);
  const custo = r.reduce((s, j, i) => s + Cm[i][j], 0);
  let melhor = Infinity;
  const perm = (a, i) => { if (i === k) { melhor = Math.min(melhor, a.reduce((s, j, ii) => s + Cm[ii][j], 0)); return; } for (let j = i; j < k; j++) { [a[i], a[j]] = [a[j], a[i]]; perm(a, i + 1); [a[i], a[j]] = [a[j], a[i]]; } };
  perm([0, 1, 2, 3, 4], 0);
  if (custo !== melhor) { falhas++; console.error('FALHOU: húngaro', custo, melhor); break; }
}
console.log(falhas ? `${falhas} falhas` : 'tudo certo');
process.exit(falhas ? 1 : 0);
