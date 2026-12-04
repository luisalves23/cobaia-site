# CHANGELOG

## 2026-12-04
- Notebook (`/notebook/`, Cloudflare e Vercel): promoção reaberta por 7 dias a pedido do Luis (novo vídeo de notebook). Volta o preço de lançamento (guia R$ 37,90, de R$ 97,90; suporte R$ 97,90, de R$ 197,90) com contagem regressiva até 11/12 às 17:58 (Brasília), 7 dias após subir. Depois disso a página volta sozinha ao preço normal.

## 2026-12-02
- WhatsApp do suporte trocado do número pessoal do Luis pelo comercial, +55 (31) 9 9755-7186 (`WHATSAPP_SUPORTE=5531997557186` na Vercel, produção e prévia). O número não fica escrito em nenhum arquivo do site: área do comprador, página de obrigado e e-mail de acesso leem essa variável. Este deploy aplica o valor novo.
- Guia do notebook, passo "Vídeo, som, bluetooth e touchpad" (as duas trilhas): o Som agora instala `firmware-sof-signed` e `alsa-ucm-conf` junto com o `pavucontrol` e reinicia, depois mostra o perfil analógico na aba Configuração, Alto-falantes sem mudo em Dispositivos de saída e `aplay -l` se continuar mudo. Socorro "Sem som" igual. Veio da dúvida de um comprador com notebook InnJoo (Celeron) no Debian 13.

## 2026-11-26
- Dia 16 (VENDAS; o Dia 15 é o PC do seguidor): página `/vendas/` com o passo a passo gratuito da equipe de marketing no Claude (Marketing Skills: instalar no Claude Code ou no claude.ai, perfil da empresa, conselho e pedidos prontos). Primeira página no visual flat dos vídeos (preto, off-white e vermelho, sem vidro), pedido do Luis para seguir daqui pra frente. Capa e prévia de DM (`assets/og/dia15.png`).
- Capa nova do Dia 14 (PLANILHA) enviada pelo Luis, em `/planilha/` e na grade de `/30-dias/`.
- Tablet: página `/tablet/pedido-recebido/` (obrigado da Kiwify dos dois produtos de tablet) com WhatsApp e contato@cobaia.dev.br. Estado completo da operação de vendas e regra de sincronia entre as contas do Claude: `CLAUDE.md` do repositório privado `cobaia-materiais`.
- Site principal vai para **cobaia.dev.br** no Cloudflare (`cloudflare/site.mjs`, `wrangler.jsonc`, `.assetsignore`): mesmas páginas; guias pagos e páginas de obrigado levam para a área nova em cobaia.dev.br/area; guias e obrigado do tablet continuam na Vercel; a Vercel segue no ar para os links antigos. Saem `plataforma/` e `maquina/` (protótipos; a plataforma de verdade está no repositório `cobaia-materiais`).
- Landing pages do tablet (`/tablet/`) e do GTA (`/gta/`) refeitas no molde da do notebook: mesmo `nb.css` + `assets/lp/tema.css` (cor por página: tablet azul, GTA pôr do sol) e `assets/lp/molde.js` (checkout, vídeos que tocam ao aparecer, botão fixo no celular). Mesmos preços e links de checkout. Tablet sem a contagem de entrega que mudava sozinha e sem o vídeo do notebook no topo (agora o reel do Dia 08). Selo da garantia corrigido no celular.
- Plataforma vai para o Cloudflare, sem servidor (`plataforma/`, `wrangler.jsonc`, `.assetsignore`, `_redirects`, `_headers`): a Oracle ficou sem vaga grátis e o Luis escolheu o caminho sem máquina. Mesmas regras da etapa 1 (webhook assinado da Kiwify libera e corta, login por e-mail + código, guias pagos conferidos a cada pedido, Pix pendente guardado), agora em Worker + banco D1. Teste de ponta a ponta com 12 casos passando no `wrangler dev`. A pasta `maquina/` fica só como referência. A Vercel segue no ar sem mudança.
- Começo da máquina da Oracle (`maquina/`), etapa 1 do plano "Operação do Cobaia na Oracle": porteiro Caddy com HTTPS, serviço vendas (webhook da Kiwify que libera e corta acesso, guarda Pix pendente e manda o e-mail da compra), serviço acesso (plataforma do aluno em `/area/` com login por e-mail + código de 6 dígitos e guias pagos servidos só depois de conferir o banco), banco SQLite de um arquivo, instalador, atualizador pelo GitHub, ferramentas de acesso e de importação das vendas antigas, e teste de ponta a ponta. A Vercel segue no ar sem mudança.

## 2026-11-25
- Guia do notebook redesenhado: boas-vindas no primeiro acesso (como funciona, 3 perguntas sobre o PC, escolha entre trilha Mac e Leve, com a Mac travada abaixo de 4 GB e 4 núcleos), depois só a trilha escolhida com mapa de fases à esquerda (onde está e o que falta) e o passo em cartões de vidro à direita. Quem já tinha progresso pula as boas-vindas. "Trocar de trilha" refaz a escolha.
- Guia do Tab M11 ganhou a trilha 3, "Nível Cobaia" (módulos 12 a 17): Android puro (GSI) com contrato de riscos, teste sem apagar (DSU), gravação com vbmeta, ajustes e saídas pra cada problema. Mapa com três caminhos e a trilha PC marcada como recomendada.
- Guia do Tab M11 reorganizado em 12 módulos (trilha tablet 0 a 5, trilha PC 6 a 11): índice com progresso por módulo, módulos abre-e-fecha, e cada passo dividido em "faça", "o que aparece" e "se não deu certo".
- Guia premium do Lenovo Tab M11 (TB330FU) em `/tablet/g/tb330fu-k7m2/`: versão só no tablet (Fases 0 a 3, com Shizuku + Canta) e versão com PC (backup e desbloqueio pelo mtkclient, root no vendor_boot com Magisk 31.1, faxina total e módulo tb330fu-perf, com rota de volta). Protegido pelo middleware como os outros guias de tablet.

## 2026-11-24
- Favicon refeito com a foto de perfil nova (a foto em si entrou via #36).
