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
  const li = 'https://www.linkedin.com/in/julianabarcels/';
  const mail = 'mailto:contato@julianabarcelos.com.br?subject=' + encodeURIComponent(en ? 'Password for the POS case' : 'Senha do case da maquininha');
  const t = en ? {
    lang:'en', title:'Protected case', h:'Sorry, this case is <strong>protected</strong>',
    p:'This project has confidential client information. But I promise you won’t regret taking a look! Just ask me for the password on LinkedIn.',
    wa:'ask for the password on LinkedIn', alt:'or by email', or:'already have it?', e:'Wrong password. The kitty didn’t like that one.', ph:'password', b:'enter', back:'back to portfolio', home:'/en/', zz:'asleep until you type the password'
  } : {
    lang:'pt-BR', title:'Case protegido', h:'Desculpa, esse case é <strong>protegido</strong>',
    p:'Esse projeto tem informações confidenciais do cliente. Mas garanto que você não vai se arrepender de olhar! É só me pedir a senha no LinkedIn.',
    wa:'pedir a senha no LinkedIn', alt:'ou por e-mail', or:'já tem a senha?', e:'Senha errada. A gatinha não gostou dessa.', ph:'senha', b:'entrar', back:'voltar ao portfólio', home:'/', zz:'dormindo até você digitar a senha'
  };
  const cat = `<svg viewBox="0 0 120 92" width="120" height="92" aria-hidden="true"><g fill="#fff" stroke="#26232b" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"><path d="M22 82 C 16 64, 36 54, 58 54 C 82 54, 100 64, 98 82 Z"/><path d="M74 68 C 73 61, 75 55, 77 49 L 84 56 C 88 55, 91 55, 94 56 L 101 49 C 103 55, 104 61, 102 68 C 100 76, 94 80, 88 80 C 81 80, 75 75, 74 68 Z"/></g><path fill="#f4c2cf" d="M79 53 l1.3 5 l3.4 -2 z M99 53 l-1.3 5 l-3.4 -2 z"/><path fill="none" stroke="#26232b" stroke-width="2.2" stroke-linecap="round" d="M80 67 q3 2.6 6 0 M91 67 q3 2.6 6 0 M42 64 q8 -4 16 -2"/><path fill="#ee9aab" d="M87 71 h3 l-1.5 1.6 z"/><path fill="none" stroke="#ec8fa3" stroke-width="3" stroke-linecap="round" d="M77 76 q11 5 22 -1"/><path fill="none" stroke="#26232b" stroke-width="9.5" stroke-linecap="round" d="M56 86 C 72 89, 88 87, 97 81"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M56 86 C 72 89, 88 87, 97 81"/></svg>`;
  return new Response(`<!DOCTYPE html><html lang="${t.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${t.title} · Juliana Barcelos</title>
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@400;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif;color:#2e2a33;padding:24px;background:#fff}
main{max-width:440px;width:100%}
.cat{position:relative;display:inline-block;margin-bottom:8px;cursor:default}
.cat svg{display:block;transform-origin:50% 100%;animation:breath 3s ease-in-out infinite}
.zz{position:absolute;left:104px;top:22px;font:500 14px "JetBrains Mono",monospace;animation:zz 2.4s ease-in-out infinite}
.bubble{position:absolute;left:96px;top:-6px;padding:5px 11px;border:2px solid #26232b;border-radius:14px 14px 14px 4px;background:#fff;font:700 14px "Familjen Grotesk",sans-serif;opacity:0;transform:translateY(6px) scale(.8);transition:.25s}
.cat.is-awake .bubble{opacity:1;transform:none}.cat.is-awake .zz{opacity:0}
@keyframes breath{50%{transform:scaleY(1.04)}}@keyframes zz{50%{transform:translateY(-4px)}}
h1{font:400 40px/1.1 "Familjen Grotesk",system-ui,sans-serif;letter-spacing:-.02em;margin:0 0 12px}
h1 strong{font-weight:700;background:linear-gradient(#8fa8e8,#8fa8e8) 0 92%/100% .2em no-repeat}
p{color:#6b6774;line-height:1.55}
.wa{display:flex;align-items:center;justify-content:center;gap:8px;height:52px;border-radius:999px;background:#2e2a33;color:#fff;text-decoration:none;font-weight:500;margin-top:20px}
.wa:hover{background:#0a66c2}
.alt{margin:12px 0 0;text-align:center;font-size:15px}.alt a{color:inherit}
.or{margin:26px 0 0;font:500 12px "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.07em}
form{display:flex;gap:8px;margin-top:10px}
input,button{box-sizing:border-box;height:48px;border-radius:999px;font:inherit;font-size:16px}
input{flex:1;min-width:0;border:1px solid #ddd;padding:0 18px}input:focus-visible,a:focus-visible,button:focus-visible{outline:2px solid #8fa8e8;outline-offset:2px}
button{border:1px solid #2e2a33;background:#fff;color:#2e2a33;padding:0 20px;cursor:pointer}button:hover{background:#f3f1f4}
.e{color:#b3402e}.back{display:inline-block;margin-top:24px;color:inherit;font-size:15px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head>
<body><main>
<div class="cat" id="cat" title="${t.zz}">${cat}<span class="zz" aria-hidden="true">z z z</span><span class="bubble" aria-hidden="true">${en?'meow!':'miau!'}</span></div>
<h1>${t.h}</h1><p>${t.p}</p>
<a class="wa" href="${li}" target="_blank" rel="noopener">${t.wa}</a>
<p class="alt"><a href="${mail}">${t.alt}</a></p>
<p class="or">${t.or}</p>
${err?`<p class="e" role="alert">${t.e}</p>`:''}
<form method="post"><input type="password" name="senha" placeholder="${t.ph}" ${err?'autofocus':''} required aria-label="${t.ph}"><button>${t.b}</button></form>
<a class="back" href="${t.home}">← ${t.back}</a>
</main>
<script>const c=document.getElementById('cat'),i=document.querySelector('input');i.addEventListener('input',()=>c.classList.toggle('is-awake',i.value.length>0));c.addEventListener('mouseenter',()=>c.classList.add('is-awake'));c.addEventListener('mouseleave',()=>{if(!i.value)c.classList.remove('is-awake')});</script>
</body></html>`,{status:401,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
