// Resolvedor (Kociemba, via cubejs) rodando fora da tela principal.
importScripts('cube.js', 'solve.js');
let ready = false;
function init() { if (!ready) { Cube.initSolver(); ready = true; } }
function valid(c, str) {
  if (c.asString() !== str) return false;
  const perm = (a, n) => a.length === n && new Set(a).size === n && a.every((x) => x >= 0 && x < n);
  if (!perm(c.cp, 8) || !perm(c.ep, 12)) return false;
  if (c.co.reduce((a, b) => a + b, 0) % 3) return false;
  if (c.eo.reduce((a, b) => a + b, 0) % 2) return false;
  const par = (a) => { let p = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) p ^= 1; return p; };
  return par(c.cp) === par(c.ep);
}
self.onmessage = (e) => {
  const d = e.data;
  try {
    init();
    if (d.cmd === 'init') return self.postMessage({ cmd: 'ready' });
    const c = Cube.fromString(d.str);
    if (!valid(c, d.str)) return self.postMessage({ cmd: 'sol', id: d.id, error: 'invalid' });
    self.postMessage({ cmd: 'sol', id: d.id, sol: c.solve() || '' });
  } catch (err) {
    self.postMessage({ cmd: 'sol', id: d.id, error: 'invalid' });
  }
};
