// Gera /ideias/index.html com o conteúdo cifrado (AES-GCM, chave PBKDF2 da senha).
// Uso: IDEIAS_PIN=**** node src/ideias-build.mjs <fonte.html> ideias/index.html
//      IDEIAS_PIN=**** node src/ideias-build.mjs --decrypt ideias/index.html <saida.html>
// A fonte em texto puro NÃO fica no repositório (ele é público): guarde fora.
import {readFileSync,writeFileSync} from 'node:fs';
import {webcrypto as c} from 'node:crypto';
const IT=300000, pin=process.env.IDEIAS_PIN;
const b64=u=>Buffer.from(u).toString('base64');
const key=async(salt)=>c.subtle.deriveKey({name:'PBKDF2',salt,iterations:IT,hash:'SHA-256'},await c.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
if(process.argv[2]==='--decrypt'){
  const h=readFileSync(process.argv[3],'utf8'),d=JSON.parse(h.match(/id="pl" type="application\/json">(.*?)<\/script>/s)[1]);
  const f=s=>new Uint8Array(Buffer.from(s,'base64'));
  const p=await c.subtle.decrypt({name:'AES-GCM',iv:f(d.i)},await key(f(d.s)),f(d.c));
  writeFileSync(process.argv[4],Buffer.from(p));process.exit(0);
}
const src=readFileSync(process.argv[2],'utf8');
const main=src.match(/<main class="id-wrap">([\s\S]*?)<\/main>/)[1];
const style=src.match(/<style>([\s\S]*?)<\/style>/)[1];
const salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12));
const ct=await c.subtle.encrypt({name:'AES-GCM',iv},await key(salt),new TextEncoder().encode(JSON.stringify({m:main,s:style})));
const pl=JSON.stringify({s:b64(salt),i:b64(iv),c:b64(new Uint8Array(ct)),n:IT});
// o JSON cifrado vai num <script type=json>; sem "<" possível (base64)
const out=`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Cobaia</title>
<meta name="theme-color" content="#0c0c0c">
<link rel="icon" href="../assets/img/favicon.png">
<style>
html,body{margin:0;height:100%;background:#0c0c0c;color:#f4f1ea;font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif}
#lk{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;padding:24px;box-sizing:border-box;-webkit-user-select:none;user-select:none}
#lk .t{font-size:1.1rem;opacity:.85}
#dots{display:flex;gap:16px;height:14px}
#dots i{width:14px;height:14px;border-radius:50%;border:1.5px solid #f4f1ea;box-sizing:border-box}
#dots i.on{background:#f4f1ea}
#dots.err{animation:sh .4s}
@keyframes sh{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
#pad{display:grid;grid-template-columns:repeat(3,76px);gap:16px}
#pad button{width:76px;height:76px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#f4f1ea;font-size:2rem;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#pad button:active{background:rgba(255,255,255,.35)}
#pad .e{background:none;pointer-events:none}
#pad .x{background:none;font-size:1rem}
</style>
</head>
<body>
<div id="lk"><div class="t">Digite a senha</div><div id="dots"><i></i><i></i><i></i><i></i></div>
<div id="pad"><button>1</button><button>2</button><button>3</button><button>4</button><button>5</button><button>6</button><button>7</button><button>8</button><button>9</button><button class="e"></button><button>0</button><button class="x" id="del" aria-label="Apagar">⌫</button></div></div>
<script id="pl" type="application/json">${pl}</script>
<script>
(function(){
var d=JSON.parse(document.getElementById("pl").textContent),v="",dots=document.querySelectorAll("#dots i"),box=document.getElementById("dots"),busy=false;
function f(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function draw(){dots.forEach(function(x,i){x.className=i<v.length?"on":""})}
async function go(){busy=true;try{
var k=await crypto.subtle.importKey("raw",new TextEncoder().encode(v),"PBKDF2",false,["deriveKey"]);
var key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:f(d.s),iterations:d.n,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["decrypt"]);
var p=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:f(d.i)},key,f(d.c))));
show(p)}catch(e){box.className="err";if(navigator.vibrate)navigator.vibrate(120);setTimeout(function(){box.className="";v="";draw();busy=false},450)}}
function show(p){
document.title="Ideias de vídeo";
var l=document.createElement("link");l.rel="stylesheet";l.href="../assets/site.css";document.head.appendChild(l);
var s=document.createElement("style");s.textContent=p.s;document.head.appendChild(s);
document.body.removeAttribute("style");document.body.innerHTML='<main class="id-wrap">'+p.m+'</main>';
var K="cobaia-ideias",st={};try{st=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
document.querySelectorAll("input[data-k]").forEach(function(i){i.checked=!!st[i.dataset.k];i.addEventListener("change",function(){st[i.dataset.k]=i.checked;try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}})})}
document.getElementById("pad").addEventListener("click",function(e){var b=e.target;if(b.tagName!=="BUTTON"||busy)return;
if(b.id==="del"){v=v.slice(0,-1);draw();return}
if(!/^\\d$/.test(b.textContent))return;v+=b.textContent;draw();if(v.length===4)go()});
document.addEventListener("keydown",function(e){if(busy||!document.getElementById("lk"))return;
if(/^\\d$/.test(e.key)){v+=e.key;draw();if(v.length===4)go()}else if(e.key==="Backspace"){v=v.slice(0,-1);draw()}});
})();
</script>
</body>
</html>
`;
writeFileSync(process.argv[3],out);
