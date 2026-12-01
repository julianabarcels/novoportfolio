// Senha para o case da POS (Cloudflare Pages Functions).
// No painel do Cloudflare Pages > Settings > Variables and Secrets, crie:
//   SITE_PASSWORD = a senha (ex.: 2612). Sem ela, nada é bloqueado.
// Opcional: PROTECTED_PATHS = caminhos protegidos, separados por vírgula.
// Se não for definido, protege o case 01 (POS e totem) em PT e EN.
const DEFAULT_PATHS = '/cases/operacao-eventos/,/en/cases/operacao-eventos/';

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const paths = (env.PROTECTED_PATHS || DEFAULT_PATHS).split(',').map(s => s.trim()).filter(Boolean);
  const pathname = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
  if (!env.SITE_PASSWORD || !paths.some(p => pathname.startsWith(p))) return next();

  const token = await sha(env.SITE_PASSWORD);
  const cookie = request.headers.get('Cookie') || '';
  if (cookie.includes('jb_access=' + token)) return next();

  const en = url.pathname.startsWith('/en/');
  if (request.method === 'POST') {
    const form = await request.formData();
    if ((form.get('senha') || '').trim() === env.SITE_PASSWORD) {
      return new Response(null, { status: 303, headers: {
        Location: url.pathname,
        'Set-Cookie': `jb_access=${token}; Path=/; Max-Age=${60*60*24*14}; HttpOnly; Secure; SameSite=Lax`
      }});
    }
    return page(true, en);
  }
  return page(false, en);
}

async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}

function page(err, en){
  const t = en ? {
    lang:'en', title:'Protected case', h:'Protected <strong>case</strong>',
    p:'This project contains confidential information. Enter the password I sent you, or <a href="mailto:contato@julianabarcelos.com.br">ask for yours</a>.',
    e:'Wrong password.', ph:'password', b:'enter', back:'back to portfolio', home:'/en/'
  } : {
    lang:'pt-BR', title:'Case protegido', h:'Case <strong>protegido</strong>',
    p:'Este projeto tem informações sob confidencialidade. Digite a senha que te enviei, ou <a href="mailto:contato@julianabarcelos.com.br">peça a sua</a>.',
    e:'Senha incorreta.', ph:'senha', b:'entrar', back:'voltar ao portfólio', home:'/'
  };
  return new Response(`<!DOCTYPE html><html lang="${t.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${t.title} · Juliana Barcelos</title>
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@400;700&family=Inter:wght@400;500&display=swap" rel="stylesheet">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif;color:#2e2a33;padding:24px}form{max-width:380px;width:100%}h1{font:400 40px/1.1 "Familjen Grotesk",system-ui,sans-serif;letter-spacing:-.02em;margin:0 0 12px}h1 strong{font-weight:700;background:linear-gradient(#8fa8e8,#8fa8e8) 0 92%/100% .2em no-repeat}p{color:#6b6774;line-height:1.55}input,button{width:100%;box-sizing:border-box;height:48px;border-radius:999px;font:inherit;font-size:16px;margin-top:12px}input{border:1px solid #ddd;padding:0 18px}input:focus-visible{outline:2px solid #8fa8e8;outline-offset:2px}button{border:0;background:#2e2a33;color:#fff;cursor:pointer}button:hover{background:#4f9a76}.e{color:#b3402e}a{color:inherit}</style></head>
<body><form method="post"><h1>${t.h}</h1><p>${t.p}</p>
${err?`<p class="e" role="alert">${t.e}</p>`:''}<input type="password" name="senha" placeholder="${t.ph}" autofocus required aria-label="${t.ph}"><button>${t.b}</button><p><a href="${t.home}">${t.back}</a></p></form></body></html>`,{status:401,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
