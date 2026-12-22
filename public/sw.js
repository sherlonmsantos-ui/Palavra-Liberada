// Service worker do Palavra liberada: deixa o app instalável e funcionando sem internet.
// - Página e config.js: rede primeiro (atualizações chegam logo); sem rede, usa a cópia guardada.
// - Bíblia, estudos, fotos, ícones, fontes e a biblioteca do Supabase: usa a cópia guardada e atualiza em segundo plano.
// - Supabase (login e progresso): nunca passa pelo cache.
// Ao mudar a lista de arquivos básicos, aumente VERSAO.
const VERSAO = 'pl-v1';
const BASE = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icones/icon-192.png', 'icones/icon-512.png', 'icones/favicon-32.png'];
const C_APP = VERSAO + '-app', C_DADOS = 'pl-dados';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C_APP).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.endsWith('-app') && k !== C_APP).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const redePrimeiro = async (req, chave) => {
  const c = await caches.open(C_APP);
  try {
    const r = await fetch(req);
    if (r.ok) c.put(chave || req, r.clone());
    return r;
  } catch (err) {
    return (await c.match(chave || req, { ignoreSearch: true })) || (await c.match('index.html')) || Response.error();
  }
};
const guardadoPrimeiro = async (e) => {
  const c = await caches.open(C_DADOS);
  const tem = await c.match(e.request);
  const busca = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => tem || Response.error());
  if (tem) { e.waitUntil(busca.catch(() => {})); return tem; }
  return busca;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.hostname.endsWith('.supabase.co')) return;
  if (u.origin === location.origin) {
    if (req.mode === 'navigate' || u.pathname === '/' || u.pathname.endsWith('/index.html')) { e.respondWith(redePrimeiro(req, 'index.html')); return; }
    if (u.pathname.endsWith('/config.js') || u.pathname.endsWith('/manifest.webmanifest')) { e.respondWith(redePrimeiro(req)); return; }
    if (/\/(biblia|estudo|fotos|icones)\//.test(u.pathname)) { e.respondWith(guardadoPrimeiro(e)); return; }
    return;
  }
  if (/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)) e.respondWith(guardadoPrimeiro(e));
});
