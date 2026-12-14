/* Cubo mágico: as lições (método das camadas, amarelo em cima, verde de frente).
   Tipos de tela: texto, giro, treinoGiros, quiz, demo (um passo real do professor, explicado giro a giro),
   manobra (sequência fixa explicada), desafio (cubo da tela), real (no cubo da pessoa, pela câmera). */
(function (root) {
  'use strict';
  const BRANCAS = ['DF', 'DR', 'BD', 'DL'];
  const MEIO = ['FR', 'BR', 'BL', 'FL'];
  const MODULOS = [
    { id: 'base', num: '01', titulo: 'Conhecendo o cubo' },
    { id: 'cruz', num: '02', titulo: 'Camada 1: a cruz branca' },
    { id: 'cantos', num: '03', titulo: 'Camada 1: os cantos brancos' },
    { id: 'meio', num: '04', titulo: 'Camada 2: o meio' },
    { id: 'topo', num: '05', titulo: 'Camada 3: o amarelo' },
    { id: 'tudo', num: '06', titulo: 'Juntando tudo' },
  ];
  const L = [];
  const lic = (mod, id, titulo, resumo, telas) => L.push({ mod, id, titulo, resumo, telas });

  // ================= 01 conhecendo o cubo =================
  lic('base', 'pecas', 'As peças do cubo', 'Centro, aresta e canto: o que cada um faz.', [
    { t: 'texto', h: 'O cubo tem três tipos de peça', p: ['Parece que são 54 quadradinhos soltos, mas o cubo é feito de peças. Cada peça tem 1, 2 ou 3 cores.', '**Centro**: o quadradinho do meio de cada face. Tem uma cor só e **nunca sai do lugar**. É ele que diz de que cor a face vai ficar.', '**Aresta**: fica entre dois centros e tem **2 cores**. São 12.', '**Canto**: fica na quina e tem **3 cores**. São 8.'], cubo: { vista: 'cima', dica: 'Arraste para girar o cubo' } },
    { t: 'texto', rot: 'Aresta', h: 'Esta é uma aresta', p: ['Em destaque, a aresta branca e verde. Ela fica entre o centro branco e o centro verde. Arraste o cubo da tela para ver as duas cores dela.'], cubo: { foco: ['DF'], vista: 'baixo' } },
    { t: 'texto', rot: 'Canto', h: 'Este é um canto', p: ['Em destaque, o canto branco, verde e laranja. As três cores dele andam sempre juntas: quando o canto muda de lugar, as três vão com ele.'], cubo: { foco: ['DFR'], vista: 'baixo' } },
    { t: 'quiz', h: 'Quantas cores tem um canto?', op: ['1', '2', '3'], certa: 2, exp: 'Canto tem 3 cores, aresta tem 2 e o centro tem 1.' },
    { t: 'quiz', h: 'Qual peça nunca muda de lugar?', op: ['O centro', 'A aresta', 'O canto'], certa: 0, exp: 'Os centros só giram em volta de si mesmos. Por isso a cor do centro diz de que cor a face vai ficar.' },
  ]);
  lic('base', 'segurar', 'Como segurar o cubo', 'Amarelo em cima e verde de frente, sempre.', [
    { t: 'texto', h: 'Amarelo em cima, verde de frente', p: ['Em todas as lições, segure o cubo com o **centro amarelo em cima** e o **centro verde de frente para você**. O branco fica embaixo.', 'Assim, quando a lição falar em "direita", é o lado direito do verde, onde fica o laranja.'], cubo: { vista: 'cima' } },
    { t: 'texto', h: 'As cores em volta', p: ['Com o amarelo em cima e o verde de frente:'], lista: ['Em cima: amarelo', 'Embaixo: branco', 'De frente: verde', 'À direita: laranja', 'Atrás: azul', 'À esquerda: vermelho'], cubo: { vista: 'cima' } },
    { t: 'quiz', h: 'Amarelo em cima e verde de frente. Que cor fica à direita?', op: ['Vermelho', 'Laranja', 'Azul'], cores: ['L', 'R', 'B'], certa: 1, exp: 'À direita fica o laranja e à esquerda o vermelho. Atrás fica o azul.' },
    { t: 'quiz', h: 'E que cor fica embaixo?', op: ['Branco', 'Azul', 'Amarelo'], cores: ['D', 'B', 'U'], certa: 0, exp: 'O branco é o oposto do amarelo. A primeira camada que você vai montar é a branca, embaixo.' },
  ]);
  lic('base', 'giros', 'Os giros que você vai usar', 'Direita, topo e frente, com nome de gente.', [
    { t: 'texto', h: 'Cada giro tem um nome simples', p: ['Aqui os giros têm nomes como **Direita sobe**, **Topo para a esquerda** e **Frente para a direita**. Sempre olhando o cubo de frente, com o amarelo em cima.', 'Na internet você vai ver letras: a direita se chama R e o topo se chama U. Aqui não precisa decorar letra nenhuma.'], cubo: { vista: 'cima' } },
    { t: 'giro', m: 'R', p: ['A coluna da direita gira para cima, como se o polegar empurrasse. O resto do cubo fica parado.'] },
    { t: 'giro', m: "R'", p: ['O contrário: a coluna da direita gira para baixo.'] },
    { t: 'giro', m: 'U', p: ['A fileira de cima gira para a esquerda. O indicador da mão direita puxa.'] },
    { t: 'giro', m: "U'", p: ['O contrário: a fileira de cima gira para a direita.'] },
    { t: 'giro', m: 'F', p: ['A face da frente gira como um volante, para a direita (no sentido do relógio).'] },
    { t: 'giro', m: "F'", p: ['O volante para a esquerda (contra o relógio).'] },
    { t: 'treinoGiros', giros: ['R', "R'", 'U', "U'", 'F', "F'"], rodadas: 6 },
  ]);
  lic('base', 'mais-giros', 'Esquerda, base e o cubo inteiro', 'Os outros giros e como desfazer qualquer um.', [
    { t: 'giro', m: "L'", h: 'Esquerda sobe', p: ['A coluna da esquerda gira para cima.'] },
    { t: 'giro', m: 'L', h: 'Esquerda desce', p: ['A coluna da esquerda gira para baixo.'] },
    { t: 'giro', m: 'D', p: ['A fileira de baixo gira para a direita.'] },
    { t: 'giro', m: "D'", p: ['A fileira de baixo gira para a esquerda.'] },
    { t: 'giro', m: 'y', p: ['Às vezes a lição pede para girar o cubo inteiro na mão. O amarelo continua em cima; só muda a cor que fica de frente.', 'Girando para a esquerda, a face da direita vem para a frente.'] },
    { t: 'treinoGiros', rodadas: 8 },
    { t: 'quiz', h: 'Você fez "Direita sobe". Como desfaz?', op: ['Direita sobe de novo', 'Direita desce', 'Topo para a esquerda'], certa: 1, exp: 'Todo giro se desfaz com o giro contrário. Direita sobe se desfaz com Direita desce.' },
  ]);
  lic('base', 'camadas', 'O plano: montar em camadas', 'Branco embaixo, meio e amarelo em cima.', [
    { t: 'texto', h: 'Três andares', p: ['O método das camadas monta o cubo como um prédio: primeiro o andar de baixo (branco), depois o do meio e por último o de cima (amarelo).', 'Cada andar tem poucas etapas, e cada etapa usa uma manobra curta que você aprende aqui.'], cubo: { vista: 'cima' } },
    { t: 'texto', h: 'As etapas', p: ['Esta é a ordem que você vai seguir:'], lista: ['**Camada 1**: margarida, cruz branca e cantos brancos', '**Camada 2**: as quatro arestas do meio', '**Camada 3**: cruz amarela, arestas amarelas, cantos amarelos no lugar e girar os cantos'], cubo: { estado: 'embaralhado', seed: 4, ate: 'camada2', vista: 'cima' } },
    { t: 'texto', h: 'O segredo: o que está pronto volta', p: ['As manobras desmontam um pouco do que já estava pronto, mas devolvem tudo até o último giro. Por isso, no meio de uma manobra, não pare: termine e confira.', 'Aqui no app, quando uma peça pronta sai do lugar por um instante, a explicação avisa e mostra quando ela volta.'] },
    { t: 'quiz', h: 'Qual camada você monta primeiro?', op: ['A branca, embaixo', 'A do meio', 'A amarela, em cima'], cores: ['D', 'F', 'U'], certa: 0, exp: 'Primeiro a branca. Com o amarelo em cima, ela fica embaixo e não atrapalha as outras.' },
  ]);

  // ================= 02 a cruz branca =================
  lic('cruz', 'margarida', 'A margarida', 'As quatro arestas brancas em volta do amarelo.', [
    { t: 'texto', h: 'Uma flor no topo', p: ['O primeiro objetivo é a **margarida**: as quatro arestas brancas no topo, com o branco para cima, em volta do centro amarelo. O amarelo é o miolo e as arestas brancas são as pétalas.', 'É mais fácil juntar as pétalas em cima, onde você enxerga tudo, do que montar a cruz direto embaixo.'], cubo: { estado: 'embaralhado', seed: 3, ate: 'margarida', foco: BRANCAS, vista: 'cima' } },
    { t: 'texto', h: 'Onde estão as arestas brancas?', p: ['Cada aresta branca tem o branco e mais uma cor. Num cubo embaralhado ela pode estar no meio do cubo, embaixo ou já no topo (às vezes virada).', 'Para cada caso tem um jeito de levar a pétala para cima. As próximas lições mostram os três.'], cubo: { estado: 'embaralhado', seed: 3, foco: BRANCAS, vista: 'cima', dica: 'Arraste para ver todas' } },
    { t: 'quiz', h: 'Na margarida, para onde aponta o branco das pétalas?', op: ['Para cima', 'Para baixo', 'Para a frente'], certa: 0, exp: 'Para cima, em volta do centro amarelo. Depois cada pétala desce e o branco fica para baixo.' },
  ]);
  lic('cruz', 'petala-meio', 'Pétala que está no meio', 'Um giro só leva a aresta para o topo.', [
    { t: 'texto', h: 'Aresta branca no meio do cubo', p: ['Quando a aresta branca está no meio (entre duas faces de lado), um giro só leva ela para o topo.', 'Repare para que lado o branco está virado: é isso que decide se o giro é da direita ou da frente.'] },
    { t: 'demo', cenario: 'petalaMeio', seed: 1, h: 'Veja no cubo', p: ['Siga a aresta em destaque. A explicação de cada giro diz o que acontece com ela.'] },
    { t: 'desafio', id: 'petala', seed: 11, h: 'Sua vez', p: ['Leve a aresta em destaque para o topo, com o branco para cima, sem derrubar as pétalas que já estão lá.'] },
  ]);
  lic('cruz', 'petala-baixo', 'Pétala que está embaixo', 'Branco para baixo ou de lado.', [
    { t: 'texto', h: 'Aresta branca embaixo', p: ['Se o branco está **para baixo**, duas voltas da frente (Frente 2 vezes) levam a aresta para o topo já com o branco para cima.', 'Se o branco está **de lado**, ela vai primeiro para o meio e de lá sobe como na lição anterior.', 'Girar a base nessa hora não estraga nada: a margarida fica no topo.'] },
    { t: 'demo', cenario: 'petalaBaixo', seed: 1, h: 'Branco para baixo', p: ['A aresta em destaque está embaixo, com o branco para baixo.'] },
    { t: 'demo', cenario: 'petalaLado', seed: 1, h: 'Branco de lado', p: ['Agora a aresta está embaixo com o branco de lado: ela passa pelo meio antes de subir.'] },
  ]);
  lic('cruz', 'petala-virada', 'Pétala virada no topo', 'Tire do topo e coloque de novo.', [
    { t: 'texto', h: 'No topo, mas com o branco de lado', p: ['Às vezes a aresta branca já está no topo, mas com o branco olhando para o lado. Ela ainda não é uma pétala.', 'A saída é tirar ela do topo e colocar de novo, agora com o branco para cima.'] },
    { t: 'demo', cenario: 'petalaVirada', seed: 8, h: 'Veja no cubo', p: ['Repare: a aresta sai do topo, desce para o meio e volta com o branco para cima.'] },
  ]);
  lic('cruz', 'liberar', 'Sem derrubar as pétalas', 'Gire o topo antes de subir uma aresta.', [
    { t: 'texto', h: 'Abra espaço antes de subir', p: ['Quando uma aresta sobe para o topo, ela entra num lugar do topo. Se já tiver uma pétala ali, essa pétala é empurrada para fora.', 'Por isso, antes de subir, **gire o topo** até o lugar de chegada ficar sem pétala. Girar o topo não estraga a margarida: as pétalas só andam em roda.'] },
    { t: 'demo', cenario: 'liberar', seed: 2, h: 'Veja no cubo', p: ['O primeiro giro tira uma pétala do caminho. Só depois a aresta sobe.'] },
    { t: 'desafio', id: 'margarida', seed: 21, h: 'Monte a margarida inteira', p: ['Use o que você aprendeu nas últimas lições.'] },
  ]);
  lic('cruz', 'cruz', 'Da margarida para a cruz branca', 'Cada pétala desce no centro da sua cor.', [
    { t: 'texto', h: 'Cada pétala desce no seu centro', p: ['Com a margarida pronta, olhe a **outra cor** de cada pétala (verde, laranja, azul ou vermelho).', 'Gire o topo até essa cor ficar em cima do centro da mesma cor: as duas partes formam uma listra na frente. Aí faça **Frente 2 vezes**: a pétala desce e encaixa embaixo, com o branco para baixo.'], cubo: { estado: 'embaralhado', seed: 3, ate: 'margarida', foco: BRANCAS, vista: 'cima' } },
    { t: 'demo', cenario: 'descer', seed: 1, h: 'Veja no cubo', p: ['A pétala em destaque vai até o centro da cor dela e só então desce.'] },
    { t: 'desafio', id: 'cruz1', seed: 31, h: 'Sua vez', p: ['Desça a aresta branca e verde para o lugar dela.'] },
    { t: 'texto', h: 'A cruz certa', p: ['Olhe embaixo: uma cruz branca. E mais: cada aresta da cruz combina com o centro do lado (verde com verde, laranja com laranja...).', 'Se a cruz branca estiver feita mas os lados não combinarem, ainda não está certa.'], cubo: { estado: 'embaralhado', seed: 3, ate: 'cruz', foco: BRANCAS, vista: 'baixo' } },
  ]);
  lic('cruz', 'cruz-real', 'A cruz no seu cubo', 'A câmera lê o seu cubo e o app guia.', [
    { t: 'texto', h: 'Hora do cubo de verdade', p: ['Embaralhe o seu cubo. O app lê as cores pela câmera e mostra, giro a giro, como fazer a margarida e a cruz.', 'Se em algum momento o seu cubo ficar diferente da tela, toque em "Meu cubo ficou diferente" e leia de novo.'] },
    { t: 'real', meta: 'cruz', h: 'Faça a cruz no seu cubo', p: ['São 6 fotos, uma de cada face, com o amarelo em cima.'], botao: 'Ler meu cubo e fazer a cruz' },
    { t: 'desafio', id: 'arestaCruz', seed: 41, h: 'Desafio extra', p: ['Três arestas da cruz já estão no lugar. Coloque a quarta sem tirar as outras.'] },
  ]);

  // ================= 03 os cantos brancos =================
  lic('cantos', 'canto-lugar', 'O lugar de cada canto', 'As três cores dizem onde ele vai.', [
    { t: 'texto', h: 'As três cores dizem o lugar', p: ['Cada canto branco tem branco e mais duas cores. O lugar dele é embaixo, **entre os três centros dessas cores**.', 'Exemplo: o canto branco, verde e laranja vai embaixo, entre o centro branco, o verde e o laranja: na frente à direita. O contorno vermelho no cubo mostra o lugar dele.'], cubo: { estado: 'embaralhado', seed: 3, ate: 'cruz', foco: ['DFR'], destinoDe: 'DFR', vista: 'auto' } },
    { t: 'quiz', h: 'Onde fica o canto branco, azul e vermelho?', op: ['Embaixo, atrás à esquerda', 'Embaixo, na frente à direita', 'No topo, atrás à direita'], certa: 0, exp: 'Azul é atrás e vermelho é à esquerda. Branco é embaixo. Então: embaixo, atrás à esquerda.' },
    { t: 'quiz', h: 'E o canto branco, laranja e azul?', op: ['Embaixo, atrás à direita', 'Embaixo, na frente à esquerda', 'Embaixo, atrás à esquerda'], certa: 0, exp: 'Laranja é à direita e azul é atrás: embaixo, atrás à direita.' },
  ]);
  lic('cantos', 'manobra-canto', 'A manobra do canto', 'Sobe, vai, desce, volta.', [
    { t: 'texto', h: 'Sobe, vai, desce, volta', p: ['A manobra do canto tem 4 giros: **Direita sobe, Topo para a esquerda, Direita desce, Topo para a direita**. Para lembrar: sobe, vai, desce, volta.', 'Ela leva o canto que está no topo, na frente à direita, para o lugar logo abaixo dele, um pouco de cada vez.'] },
    { t: 'manobra', alg: "R U R' U'", repetir: 6, foco: ['DFR'], h: 'Faça 6 vezes e veja', p: ['Num cubo montado, faça a manobra 6 vezes seguidas. Repare no canto em destaque: ele passeia e, na 6ª vez, tudo volta ao normal.'], titulo: 'A manobra do canto, 6 vezes', explica: 'Num cubo montado, a manobra do canto feita 6 vezes seguidas devolve tudo ao lugar.', nomeManobra: 'Manobra do canto',
      porque: (j, r) => ['Direita sobe (sobe).', 'Topo para a esquerda (vai).', 'Direita desce (desce).', r === 6 ? 'Topo para a direita (volta). Sexta vez completa: o cubo voltou a ficar montado!' : `Topo para a direita (volta). Fim da ${r}ª vez.`][j],
      depois: 'O cubo voltou ao normal. Feita 6 vezes, a manobra se desfaz sozinha: por isso você pode repetir até o canto encaixar sem medo de estragar o resto.' },
    { t: 'quiz', h: 'Qual é a ordem da manobra do canto?', op: ['Direita sobe, topo para a esquerda, direita desce, topo para a direita', 'Direita desce, topo para a direita, direita sobe, topo para a esquerda', 'Topo para a esquerda, direita sobe, topo para a direita, direita desce'], certa: 0, exp: 'Sobe, vai, desce, volta.' },
  ]);
  lic('cantos', 'canto-vezes', 'Quantas vezes repetir', 'Para onde o branco aponta decide: 1, 3 ou 5.', [
    { t: 'texto', h: 'Olhe para onde o branco aponta', p: ['Deixe o lugar do canto (embaixo) na frente à direita e gire o topo até o canto ficar bem em cima dele. Agora veja o branco do canto:'], lista: ['Branco virado **para a direita**: 1 vez', 'Branco **para cima**: 3 vezes', 'Branco virado **para a frente**, para você: 5 vezes'] },
    { t: 'demo', cenario: 'cantoDireita', seed: 1, h: 'Branco para a direita: 1 vez', p: ['O canto em destaque desce com uma manobra só.'] },
    { t: 'demo', cenario: 'cantoCima', seed: 3, h: 'Branco para cima: 3 vezes', p: ['A cada vez o canto gira um pouco. Na 3ª ele encaixa.'] },
    { t: 'demo', cenario: 'cantoFrente', seed: 1, h: 'Branco para a frente: 5 vezes', p: ['O caso mais longo: 5 vezes. O resto do cubo volta ao lugar no fim de cada vez.'] },
    { t: 'quiz', h: 'O canto está em cima do lugar dele, com o branco para cima. Quantas vezes?', op: ['1', '3', '5'], certa: 1, exp: 'Branco para cima: 3 vezes. Para a direita: 1. Para a frente: 5.' },
  ]);
  lic('cantos', 'canto-preso', 'Canto preso embaixo', 'Tire com uma manobra e coloque certo.', [
    { t: 'texto', h: 'Canto no lugar errado ou girado', p: ['Se um canto branco está embaixo mas no lugar errado, ou no lugar certo com o branco de lado, ele precisa sair.', 'Deixe ele na frente à direita e faça a manobra do canto **uma vez**: ele sobe para o topo. Depois coloque no lugar como antes.'] },
    { t: 'demo', cenario: 'cantoPreso', seed: 8, h: 'Veja no cubo', p: ['O canto em destaque sai de baixo com uma manobra.'] },
    { t: 'desafio', id: 'canto', seed: 51, h: 'Coloque o último canto', p: ['A cruz e três cantos estão prontos. Falta um.'] },
    { t: 'desafio', id: 'cantoPreso', seed: 61, h: 'Solte o canto preso', p: ['Esse canto está preso embaixo. Tire e coloque certo, sem desmontar o resto.'] },
  ]);
  lic('cantos', 'camada1-real', 'A camada 1 no seu cubo', 'Margarida, cruz e cantos de uma vez.', [
    { t: 'texto', h: 'A primeira camada inteira', p: ['Agora junte tudo: margarida, cruz e os quatro cantos. No fim, a face de baixo fica toda branca e a primeira fileira de cada lado combina com o centro.'], cubo: { estado: 'embaralhado', seed: 3, ate: 'camada1', vista: 'baixo' } },
    { t: 'real', meta: 'camada1', h: 'Faça a camada 1 no seu cubo', p: ['O app lê o cubo e guia cada giro, com a peça da vez em destaque.'], botao: 'Ler meu cubo e fazer a camada 1' },
  ]);

  // ================= 04 a camada do meio =================
  lic('meio', 'meio-pecas', 'As peças do meio', 'Arestas sem amarelo e sem branco.', [
    { t: 'texto', h: 'Arestas sem amarelo', p: ['A camada do meio tem 4 arestas: verde e laranja, laranja e azul, azul e vermelha, vermelha e verde. Nenhuma tem amarelo nem branco.', 'Procure no topo uma aresta **sem amarelo**: ela é do meio. As que têm amarelo ficam para a camada 3.'], cubo: { estado: 'embaralhado', seed: 3, ate: 'camada1', foco: MEIO, vista: 'cima' } },
    { t: 'quiz', h: 'Qual destas arestas é da camada do meio?', op: ['Amarela e verde', 'Verde e laranja', 'Branca e azul'], certa: 1, exp: 'Peça do meio não tem amarelo nem branco.' },
  ]);
  lic('meio', 'meio-direcao', 'Para que lado ela vai', 'A listra na frente e a cor de cima.', [
    { t: 'texto', h: 'A listra e a cor de cima', p: ['**1)** Gire o topo até a cor de lado da aresta ficar em cima do centro da mesma cor: as duas formam uma listra na frente.', '**2)** Olhe a cor de cima da aresta. Se ela combina com o centro da **direita**, a aresta vai para a direita. Se combina com o da **esquerda**, vai para a esquerda.'] },
    { t: 'quiz', h: 'A listra verde está na frente. A cor de cima da aresta é laranja. Para onde ela vai?', op: ['Para a direita', 'Para a esquerda'], certa: 0, exp: 'Com o verde de frente, o laranja fica à direita. Então ela vai para a direita.' },
    { t: 'quiz', h: 'Listra laranja na frente, cor de cima azul. Para onde?', op: ['Para a direita', 'Para a esquerda'], certa: 0, exp: 'Com o laranja de frente, quem fica à direita é o azul. Vai para a direita.' },
  ]);
  lic('meio', 'meio-direita', 'Manobra para a direita', 'Tira o canto, junta com a aresta e desce os dois.', [
    { t: 'texto', h: 'Duas partes', p: ['A manobra para a direita tem 8 giros, em duas partes:'], lista: ['**Parte 1**: a aresta sai da frente, o canto branco de baixo sobe e fica colado nela.', '**Parte 2**: os dois vão juntos para o lado e descem juntos para o lugar.'] },
    { t: 'texto', h: 'Os 8 giros', p: ['Topo para a esquerda, Direita sobe, Topo para a direita, Direita desce (parte 1). Topo para a direita, Frente para a esquerda, Topo para a esquerda, Frente para a direita (parte 2).', 'Parece muito, mas cada giro tem um motivo. Veja no cubo.'] },
    { t: 'demo', cenario: 'meioDireita', seed: 1, h: 'Veja no cubo', p: ['Siga a aresta em destaque até ela encaixar no meio.'] },
  ]);
  lic('meio', 'meio-esquerda', 'Manobra para a esquerda', 'O espelho da manobra para a direita.', [
    { t: 'texto', h: 'O espelho da outra', p: ['Para a esquerda é a mesma ideia, espelhada: Topo para a direita, Esquerda sobe, Topo para a esquerda, Esquerda desce. Depois Topo para a esquerda, Frente para a direita, Topo para a direita, Frente para a esquerda.'] },
    { t: 'demo', cenario: 'meioEsquerda', seed: 1, h: 'Veja no cubo', p: ['Agora a cor de cima combina com o centro da esquerda.'] },
    { t: 'desafio', id: 'meio', seed: 71, h: 'Sua vez', p: ['A camada 1 e três arestas do meio estão prontas. Coloque a última.'] },
  ]);
  lic('meio', 'meio-presa', 'Aresta presa no meio', 'Tire de lá com a mesma manobra.', [
    { t: 'texto', h: 'No lugar errado ou de cabeça para baixo', p: ['Se uma aresta do meio está no meio mas errada, ou se não tem nenhuma aresta sem amarelo no topo, tire uma de lá: deixe ela na frente à direita e faça a manobra para a direita uma vez.', 'Ela sobe para o topo e aí você coloca do jeito certo.'] },
    { t: 'demo', cenario: 'meioPresa', seed: 2, h: 'Veja no cubo', p: ['A aresta em destaque sai do meio e vai para o topo.'] },
    { t: 'desafio', id: 'meioPresa', seed: 81, h: 'Solte a aresta presa', p: ['Tire e coloque certo, sem desmontar o branco.'] },
  ]);
  lic('meio', 'camada2-real', 'A camada 2 no seu cubo', 'As quatro arestas do meio no cubo de verdade.', [
    { t: 'real', meta: 'camada2', h: 'Faça a camada 2 no seu cubo', p: ['Com a camada 1 pronta, faça as quatro arestas do meio. Se a camada 1 ainda não estiver pronta, o app faz ela antes.'], botao: 'Ler meu cubo e fazer a camada 2' },
  ]);

  // ================= 05 o amarelo =================
  lic('topo', 'cruz-amarela', 'A cruz amarela', 'Ponto, L ou linha: uma manobra resolve.', [
    { t: 'texto', h: 'Três desenhos no topo', p: ['Olhe só o topo: as arestas com o amarelo para cima formam um desenho. Pode ser um **ponto** (só o centro), um **L** ou uma **linha**.', 'A manobra da cruz é: Frente para a direita, a manobra do canto uma vez, Frente para a esquerda.'] },
    { t: 'demo', cenario: 'cruzPonto', seed: 8, h: 'Ponto: faça uma vez', p: ['Do ponto, uma manobra faz aparecer um L.'] },
    { t: 'demo', cenario: 'cruzL', seed: 2, h: 'L: aponte para 9 horas', p: ['Deixe o L apontando para trás e para a esquerda, como os ponteiros às 9 horas. A manobra vira o L numa linha.'] },
    { t: 'demo', cenario: 'cruzLinha', seed: 1, h: 'Linha deitada: a cruz fecha', p: ['Com a linha deitada (da esquerda para a direita), a manobra fecha a cruz.'] },
    { t: 'desafio', id: 'cruzAmarela', seed: 91, h: 'Sua vez', p: ['Faça a cruz amarela no cubo da tela.'] },
  ]);
  lic('topo', 'arestas-amarelas', 'Arestas amarelas no lugar', 'Cada aresta com o centro da sua cor.', [
    { t: 'texto', h: 'Cada aresta com o seu centro', p: ['A cruz amarela está pronta, mas a cor de lado de cada aresta precisa combinar com o centro do lado.', 'Gire o topo até duas combinarem. Se forem vizinhas, deixe uma atrás e a outra à direita e faça a manobra das arestas: Direita sobe, Topo para a esquerda, Direita desce, Topo para a esquerda, Direita sobe, Topo 2 vezes, Direita desce.'] },
    { t: 'demo', cenario: 'arestasVizinhas', seed: 2, h: 'Duas vizinhas certas', p: ['As duas certas ficam atrás e à direita; a manobra troca as outras duas.'] },
    { t: 'demo', cenario: 'arestasOpostas', seed: 11, h: 'Duas opostas certas', p: ['Se as certas estão uma de frente para a outra, uma manobra deixa duas vizinhas certas. Aí é o caso anterior.'] },
    { t: 'desafio', id: 'arestasAmarelas', seed: 95, h: 'Sua vez', p: ['Acerte as arestas amarelas com os centros.'] },
  ]);
  lic('topo', 'cantos-lugar', 'Cantos amarelos no lugar', 'Lugar certo primeiro, girar depois.', [
    { t: 'texto', h: 'Lugar certo, mesmo girado', p: ['Um canto amarelo está no lugar certo quando as cores dele são as dos três centros em volta, mesmo que esteja girado.', 'Deixe um canto certo na frente à direita, em cima, e faça a manobra dos cantos: os outros três rodam de lugar. Repita até os quatro estarem no lugar.'] },
    { t: 'demo', cenario: 'cantosLugar', seed: 1, h: 'Um canto já no lugar', p: ['O canto certo fica parado na frente à direita.'] },
    { t: 'demo', cenario: 'cantosNenhum', seed: 1, h: 'Nenhum no lugar', p: ['Faça a manobra uma vez de qualquer posição: um canto cai no lugar.'] },
    { t: 'desafio', id: 'cantosLugar', seed: 97, h: 'Sua vez', p: ['Coloque os quatro cantos amarelos no lugar (podem ficar girados).'] },
  ]);
  lic('topo', 'cantos-girar', 'Girar os cantos amarelos', 'A base bagunça e volta sozinha.', [
    { t: 'texto', h: 'A base vai bagunçar (e voltar)', p: ['Segure com um canto torcido na frente à direita, em cima. Repita **Direita desce, Base para a esquerda, Direita sobe, Base para a direita** até o amarelo dele ficar para cima: sempre 2 ou 4 vezes.', 'Depois **gire só o topo** para trazer o próximo canto torcido para a frente à direita. Não gire o cubo inteiro nessa etapa: a base bagunçada volta sozinha quando o último canto ficar certo.'] },
    { t: 'demo', cenario: 'cantosGirar', seed: 1, h: 'Veja no cubo', p: ['Repare que a base bagunça no meio do caminho e volta no fim.'] },
    { t: 'desafio', id: 'cantosGirar', seed: 99, h: 'Sua vez', p: ['Gire os cantos até o cubo ficar montado.'] },
  ]);
  lic('topo', 'ultimo', 'O último giro', 'Alinhe o topo e o cubo está montado.', [
    { t: 'texto', h: 'Alinhe o topo', p: ['Quando todos os cantos estão com o amarelo para cima, falta só girar o topo até as cores baterem com os centros. Cubo montado!'] },
    { t: 'demo', cenario: 'ultimo', seed: 1, h: 'Veja no cubo', p: ['Um giro do topo e pronto.'] },
    { t: 'quiz', h: 'Na hora de girar os cantos, a base ficou bagunçada. O que fazer?', op: ['Continuar: ela volta sozinha no fim', 'Desmontar a base e começar de novo', 'Girar o cubo inteiro para arrumar'], certa: 0, exp: 'É normal. Termine todos os cantos sem girar o cubo inteiro, e a base volta.' },
  ]);

  // ================= 06 juntando tudo =================
  lic('tudo', 'tudo-real', 'Monte o cubo inteiro', 'Do embaralhado ao montado, no seu cubo.', [
    { t: 'texto', h: 'Do embaralhado ao montado', p: ['Agora é o cubo todo, etapa por etapa. Na primeira vez demora; com prática, fica bem mais rápido.', 'Se travar, o app mostra exatamente o próximo giro e o porquê.'] },
    { t: 'real', meta: 'tudo', h: 'Monte o seu cubo', p: ['Embaralhe, leia pela câmera e siga.'], botao: 'Ler meu cubo e montar tudo' },
    { t: 'texto', h: 'Sem o cubo por perto?', p: ['Na aba Treino tem o cubo da tela, com dica explicada, escolha de peça e desafios de cada etapa.'] },
  ]);
  lic('tudo', 'cronometro', 'Treine e marque seu tempo', 'Cronômetro, média de 5 e a solução rápida.', [
    { t: 'texto', h: 'O cronômetro', p: ['Na aba Treino tem um cronômetro: embaralhe do jeito que ele mostra, toque para começar e toque para parar.', 'A **média de 5** tira o melhor e o pior dos últimos 5 tempos e faz a média dos 3 do meio. Ela mostra o seu ritmo melhor do que um tempo sozinho.'] },
    { t: 'quiz', h: 'Seus últimos 5 tempos: 50, 40, 45, 70 e 42 segundos. Qual é a média de 5?', op: ['49,4 segundos', '45,7 segundos', '42 segundos'], certa: 1, exp: 'Tira o melhor (40) e o pior (70). A média de 50, 45 e 42 é 45,7 segundos.' },
    { t: 'texto', h: 'A solução rápida', p: ['Está provado que todo cubo embaralhado pode ser montado em até 20 giros. No Resolver, a "Solução rápida" mostra um caminho curto assim, de uns 20 giros, achado pelo computador.', 'Ela não é para decorar: serve para ver que o cubo sempre tem saída. Para aprender, o caminho são as camadas.'] },
  ]);

  const api = { MODULOS, LICOES: L };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Licoes = api;
})(typeof self !== 'undefined' ? self : this);
