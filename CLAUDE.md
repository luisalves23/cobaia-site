
# Operação de vendas

O estado completo da operação (site, área do comprador, Kiwify, e-mails, regra de sincronia entre as contas do Claude) está no `CLAUDE.md` do repositório privado `luisalves23/cobaia-materiais`. Leia lá antes de mexer em `cloudflare/`, nas páginas de venda ou nas páginas de obrigado.

# Publicar no ar (regra do Luis, 16/12/2026)

O site, os guias e as páginas ficam em **cobaia.dev.br**, que é servido pelo **Cloudflare** (Workers Builds), não pela Vercel. Merge na `main` NÃO publica. Para ir ao ar:

1. Merge do PR na `main`.
2. `git push origin main:claude/project-thread-kivilz` (a branch de produção do Cloudflare; se ela tiver commit que a `main` não tem, faça merge da `main` nela, sem force).
3. Confirmar o deploy: `gh api repos/luisalves23/cobaia-site/commits/<sha>/check-runs` deve mostrar "Workers Builds: cobaia-site" com conclusion `success`.

Só avise o Luis que está no ar depois do passo 3, com o link clicável (https://cobaia.dev.br/...), nunca só o número do PR. A Vercel (`cobaia-dev.vercel.app`) é o site antigo: só serve os guias de tablet e `/api`.
