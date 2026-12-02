# CHANGELOG

## 2026-12-02
- WhatsApp do suporte trocado do número pessoal do Luis pelo comercial, +55 (31) 9 9755-7186 (`WHATSAPP_SUPORTE=5531997557186` na Vercel, produção e prévia). O número não fica escrito em nenhum arquivo do site: área do comprador, página de obrigado e e-mail de acesso leem essa variável. Este deploy aplica o valor novo.
- Guia do notebook, passo "Vídeo, som, bluetooth e touchpad" (as duas trilhas): o Som agora instala `firmware-sof-signed` e `alsa-ucm-conf` junto com o `pavucontrol` e reinicia, depois mostra o perfil analógico na aba Configuração, Alto-falantes sem mudo em Dispositivos de saída e `aplay -l` se continuar mudo. Socorro "Sem som" igual. Veio da dúvida de um comprador com notebook InnJoo (Celeron) no Debian 13.

## 2026-11-26
- Landing pages do tablet (`/tablet/`) e do GTA (`/gta/`) refeitas no molde da do notebook: mesmo `nb.css` + `assets/lp/tema.css` (cor por página: tablet azul, GTA pôr do sol) e `assets/lp/molde.js` (checkout, vídeos que tocam ao aparecer, botão fixo no celular). Mesmos preços e links de checkout. Tablet sem a contagem de entrega que mudava sozinha e sem o vídeo do notebook no topo (agora o reel do Dia 08). Selo da garantia corrigido no celular.

## 2026-11-25
- Guia do notebook redesenhado: boas-vindas no primeiro acesso (como funciona, 3 perguntas sobre o PC, escolha entre trilha Mac e Leve, com a Mac travada abaixo de 4 GB e 4 núcleos), depois só a trilha escolhida com mapa de fases à esquerda (onde está e o que falta) e o passo em cartões de vidro à direita. Quem já tinha progresso pula as boas-vindas. "Trocar de trilha" refaz a escolha.
- Guia do Tab M11 ganhou a trilha 3, "Nível Cobaia" (módulos 12 a 17): Android puro (GSI) com contrato de riscos, teste sem apagar (DSU), gravação com vbmeta, ajustes e saídas pra cada problema. Mapa com três caminhos e a trilha PC marcada como recomendada.
- Guia do Tab M11 reorganizado em 12 módulos (trilha tablet 0 a 5, trilha PC 6 a 11): índice com progresso por módulo, módulos abre-e-fecha, e cada passo dividido em "faça", "o que aparece" e "se não deu certo".
- Guia premium do Lenovo Tab M11 (TB330FU) em `/tablet/g/tb330fu-k7m2/`: versão só no tablet (Fases 0 a 3, com Shizuku + Canta) e versão com PC (backup e desbloqueio pelo mtkclient, root no vendor_boot com Magisk 31.1, faxina total e módulo tb330fu-perf, com rota de volta). Protegido pelo middleware como os outros guias de tablet.

## 2026-11-24
- Favicon refeito com a foto de perfil nova (a foto em si entrou via #36).
