# julianabarcelos.com.br

Site estático em HTML, CSS e JS puro, sem build. Português na raiz (`/`) e inglês em `/en/`.

## Publicar no Cloudflare Pages
1. Crie um repositório no GitHub e suba todo o conteúdo desta pasta (o `index.html` fica na raiz).
2. Cloudflare > Workers & Pages > Create > Pages > Connect to Git > escolha o repositório.
3. Framework preset: **None**. Build command: vazio. Build output directory: `/`.
4. Em Settings > Variables and Secrets, crie `SITE_PASSWORD` com o valor `2612` (tipo Secret).
5. Faça o deploy (ou um novo deploy, se já tiver feito antes de criar a variável).
6. Confira o endereço `.pages.dev`: o case 01 (POS e totem) deve pedir a senha, em PT e em EN.
7. Em Custom domains, adicione `julianabarcelos.com.br`. Só depois desligue o projeto na Vercel.

## Senha
- Protege só o case 01, em `/cases/operacao-eventos/` e `/en/cases/operacao-eventos/`.
- A senha fica na Cloudflare, não no código. Para trocar, mude `SITE_PASSWORD` e faça um novo deploy.
- Depois de acertar a senha, a pessoa fica liberada por 14 dias.
- Para proteger outras páginas, crie `PROTECTED_PATHS` com os caminhos separados por vírgula.
- Só funciona publicando pelo GitHub (não pelo "arrastar pasta").

## Estrutura
- `index.html`: home · `cases/*/index.html`: cases · `en/`: versão em inglês, com a mesma estrutura
- `css/style.css` (cores no topo, em `:root`) · `css/case.css` · `js/main.js`
- `assets/img/`: imagens · `functions/_middleware.js`: senha
- Ao editar um texto em português, edite também a página equivalente em `en/`.
