// Porteiro da Vercel (Routing Middleware): a Bíblia (public/biblia) e os estudos (public/estudo)
// só são entregues a quem manda o login de uma conta APROVADA no cabeçalho Authorization.
// A conferência é feita no próprio Supabase (função eh_aprovado), que também valida o token.
// URL e chave publishable precisam ser as mesmas de public/config.js (podem vir de variáveis de ambiente).
import { next } from '@vercel/functions';

export const config = { matcher: ['/biblia/:path*', '/estudo/:path*'] };

const SB_URL = process.env.SUPABASE_URL || 'https://qvqchrhhpmxkjqxdxqdl.supabase.co';
const SB_KEY = process.env.SUPABASE_KEY || 'sb_publishable_xHnjTuGeBFkqpiRr6RThKw_v8aumio9';
const CACHE = new Map(); // token -> { p: Promise<boolean>, exp }

function aprovado(token) {
  const agora = Date.now();
  const c = CACHE.get(token);
  if (c && c.exp > agora) return c.p;
  if (CACHE.size > 1000) CACHE.clear();
  const item = { exp: agora + 5 * 60e3 };
  item.p = fetch(`${SB_URL}/rest/v1/rpc/eh_aprovado`, {
    method: 'POST',
    headers: { apikey: SB_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: '{}',
  })
    .then(async (r) => (r.ok ? (await r.json()) === true : false))
    .catch(() => false)
    .then((ok) => { if (!ok) item.exp = Date.now() + 30e3; return ok; });
  CACHE.set(token, item);
  return item.p;
}

const negar = () => new Response(JSON.stringify({ erro: 'Entre com uma conta aprovada para ver este conteúdo.' }), {
  status: 401,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

export default async function middleware(request) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !(await aprovado(token))) return negar();
  return next();
}
