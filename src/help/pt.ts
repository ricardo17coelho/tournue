import type { HelpContent } from './types'

const pt: HelpContent = {
  title: 'Ajuda e guia',
  intro: 'Tudo sobre o Tournue: como organizar um torneio desde o primeiro participante até à final, todos os formatos e desportos, como funcionam resultados e classificações, e como jogadores e adeptos acompanham tudo ao vivo.',
  searchLabel: 'Pesquisar na ajuda',
  noResults: 'Nada encontrado. Experimenta outra palavra.',
  contents: 'Índice',
  labels: {
    sport: 'Desporto',
    scoring: 'Pontuação',
    draws: 'Empates',
    points: 'Pontos V / E / D',
    bestOf: 'Melhor de',
    formats: 'Formatos',
    defaultFormat: 'Formato sugerido',
    yes: 'Sim',
    no: 'Não',
    scoringKinds: { score: 'Resultado', sets: 'Sets', outcome: 'Vitória / empate / derrota' },
    tiebreaker: 'Critério',
    meaning: 'O que compara',
    usedBy: 'Usado em',
    tiebreakers: {
      points: 'Total de pontos de vitórias, empates e derrotas.',
      head_to_head: 'Uma mini-classificação só com os jogos entre os empatados (pontos, depois diferença).',
      difference: 'Marcados menos sofridos (golos, sets, pontos, legs, ...).',
      scored: 'Total marcado (golos, sets, pontos, ...).',
      wins: 'Número de jogos ganhos.',
      buchholz: 'Soma dos pontos de todos os adversários que defrontaste. Uma vitória contra adversários fortes vale mais.',
    },
    tiebreakerNames: { points: 'Pontos', head_to_head: 'Confronto direto', difference: 'Diferença', scored: 'Marcados', wins: 'Vitórias', buchholz: 'Buchholz' },
    orderBySport: 'Ordem por desporto',
    soon: 'em breve',
  },
  chapters: [
    {
      id: 'start',
      title: 'Primeiros passos',
      icon: 'rocket',
      sections: [
        {
          id: 'what-is-tournue',
          title: 'O que é o Tournue?',
          blocks: [
            { type: 'p', text: 'O Tournue é uma aplicação web para organizar torneios de quase qualquer desporto ou jogo: futebol, futsal, futebol virtual (EA FC / eFootball), padel, ténis, ténis de mesa, badminton, voleibol, basquetebol, andebol, floorball, dardos, xadrez, esports e muito mais.' },
            { type: 'p', text: 'Crias o torneio, adicionas os participantes e geras os jogos. Durante o evento introduzes os resultados e **todos os que acompanham o torneio veem cada resultado de imediato**, no telemóvel ou num ecrã grande no local. Ninguém precisa de recarregar a página.' },
            { type: 'list', items: [
              '**Organizadores** precisam de uma conta.',
              '**Jogadores** só precisam de conta se a organização os deixar inscrever-se sozinhos (vê *Jogadores e inscrições*). **Adeptos** não precisam de nada: abrem um link ou leem um código QR.',
              'Funciona em telemóveis, tablets e computadores, em inglês, alemão e português, em modo claro ou escuro.',
            ] },
          ],
        },
        {
          id: 'quick-start',
          title: 'O teu primeiro torneio em 5 passos',
          blocks: [
            { type: 'steps', items: [
              '**Entra** (canto superior direito). Com link por email ou palavra-passe.',
              '**Cria um torneio**: escolhe o desporto, dá-lhe um nome, indica onde se joga e quem o pode ver.',
              '**Adiciona participantes** no separador *Participantes*: cola os nomes, um por linha. Ou deixa os jogadores inscreverem-se sozinhos no separador *Inscrições*.',
              '**Cria uma fase** no separador *Calendário*: escolhe um formato (liga, eliminatória, Americano, ...) e carrega em *Criar fase*. Todos os jogos são gerados.',
              '**Partilha e joga**: envia o link ou mostra o código QR do separador *Partilhar* e depois toca nos jogos para introduzir resultados.',
            ] },
            { type: 'tip', text: 'Experimenta primeiro com um torneio de teste e alguns nomes inventados. Depois podes apagá-lo em *Partilhar → Zona de perigo*.' },
          ],
        },
        {
          id: 'account',
          title: 'Entrar',
          blocks: [
            { type: 'p', text: 'Há duas formas de entrar:' },
            { type: 'list', items: [
              '**Link por email**: introduz o teu email e carrega em *Enviar link*. Abre o email e clica no link; entras sem palavra-passe.',
              '**Palavra-passe**: introduz email e palavra-passe. Para criar uma conta assim, marca *Criar uma conta nova* e, se quiseres, o teu nome. Pode ser preciso confirmar o email primeiro.',
            ] },
            { type: 'p', text: 'Depois de entrares, *Os meus torneios* mostra todos os torneios que organizas e, em *Onde jogo*, aqueles em que te inscreveste como jogador.' },
            { type: 'p', text: '**O teu nome** é o nome do teu perfil e é usado em todos os torneios em que jogas. Muda-o no menu de utilizador em *Perfil*; as tuas inscrições nos torneios são renomeadas automaticamente (os nomes das equipas mantêm-se).' },
            { type: 'p', text: 'Também em *Perfil*: carrega uma **foto** (aparece no menu de utilizador e junto ao teu nome nos torneios em que jogas sozinho; pares e equipas mantêm as iniciais), muda o teu **endereço de email** (confirma a alteração a partir do endereço antigo e do novo) e define ou muda a tua **palavra-passe**, para iniciares sessão sem ligação por email.' },
            { type: 'tip', text: 'Não recebeste o email? Vê a pasta de spam e espera um minuto. Os emails de acesso são limitados por hora, por isso evita pedir muitos links seguidos.' },
          ],
        },
      ],
    },
    {
      id: 'organise',
      title: 'Organizar',
      icon: 'clipboard',
      sections: [
        {
          id: 'create',
          title: 'Criar um torneio',
          blocks: [
            { type: 'p', text: 'Vai a *Os meus torneios → Novo torneio*. O formulário tem três partes.' },
            { type: 'p', text: '**Desporto ou jogo.** O desporto define valores por omissão: como se introduz um resultado (resultado, sets ou vitória/empate/derrota), se há empates, pontos por resultado, critérios de desempate e que formatos são oferecidos. A lista completa está em *Desportos* abaixo.' },
            { type: 'p', text: '**Detalhes.**' },
            { type: 'list', items: [
              '**Nome**: aparece em todo o lado, até 120 caracteres.',
              '**Onde se joga?** *Presencial*, *Online* ou *Híbrido*. Em torneios online o campo do local passa a *Plataforma* (ex. PS5, Discord). Futebol virtual e esports começam como *Online*.',
              '**Quem pode ver?** Ver *Visibilidade* abaixo. Por omissão é *Só com link*.',
              '**Início**, **Local / Plataforma** e **Descrição**: opcionais, aparecem na página pública.',
            ] },
            { type: 'p', text: '**Pontuação.** Pontos por vitória, empate e derrota (meios pontos permitidos, ex. 0.5 por um empate no xadrez) e, nos desportos com sets, o número de sets (*melhor de* 1, 3, 5 ou 7).' },
            { type: 'warn', text: 'Nome, desporto, visibilidade e pontuação ainda não podem ser alterados na aplicação depois de criar o torneio. Confirma-os antes de carregar em *Criar torneio*.' },
          ],
        },
        {
          id: 'visibility',
          title: 'Visibilidade: quem pode ver',
          blocks: [
            { type: 'table', head: ['Opção', 'Quem vê o torneio'], rows: [
              ['Público', 'Qualquer pessoa com o link. Também vai aparecer num diretório público de torneios (em breve); até lá funciona como *Só com link*.'],
              ['Só com link', 'Quem tiver o link ou ler o código QR. Não aparece em nenhuma lista. (Por omissão)'],
              ['Privado', 'Só os organizadores e os jogadores inscritos. Todos os outros veem *Este torneio não existe ou é privado*. Com um link de convite válido continua a ser possível inscrever-se.'],
            ] },
            { type: 'p', text: 'Só os organizadores podem alterar alguma coisa, seja qual for a visibilidade.' },
          ],
        },
        {
          id: 'participants',
          title: 'Participantes e cabeças de série',
          blocks: [
            { type: 'p', text: 'No separador *Participantes*:' },
            { type: 'list', items: [
              'Escolhe o **tipo**: *Jogador*, *Dupla* ou *Equipa* (depende do desporto, ex. o padel oferece duplas e jogadores, o futebol oferece equipas).',
              'Cola os **nomes**, um por linha ou separados por vírgulas, e carrega em *Adicionar*. Podes adicionar mais depois.',
              'A **ordem da lista define as cabeças de série**: o n.º 1 é o mais forte. Usa a seta para subir alguém, ou *Baralhar ordem* para um sorteio aleatório.',
              'Usa o caixote do lixo para remover alguém.',
            ] },
            { type: 'p', text: 'A ordem é importante: decide os grupos (sorteio em serpentina), quem fica isento numa eliminatória, a primeira ronda do sistema suíço e a primeira ronda do Mexicano.' },
            { type: 'tip', text: 'Para duplas e equipas, escreve o nome da dupla ou equipa, ex. "Ana & Rui" ou "FC Exemplo".' },
            { type: 'warn', text: 'Uma fase usa os participantes e a ordem **do momento em que é criada**. Participantes adicionados ou reordenados depois não entram automaticamente; apaga e volta a criar a fase se for preciso (isso apaga também os resultados dela).' },
            { type: 'p', text: 'Os jogadores também se podem **inscrever sozinhos** com a própria conta (vê *Jogadores e inscrições*). As inscrições deles mostram os nomes dos jogadores, e as que esperam pela tua aprovação aparecem acima da lista. Com *Conta obrigatória* ligado, não podes adicionar nomes à mão.' },
          ],
        },
        {
          id: 'stages',
          title: 'Fases e calendário',
          blocks: [
            { type: 'p', text: 'Uma **fase** é uma parte do torneio com um formato: uma fase de grupos, uma eliminatória, um Americano, ... No separador *Calendário*, escolhe o **formato**, define as opções, vê a pré-visualização (ex. *45 jogos em 9 rondas*) e carrega em **Criar fase**. Todos os jogos são criados de uma vez (no sistema suíço e no Mexicano: a primeira ronda).' },
            { type: 'p', text: 'Cada fase tem o seu separador ao lado de *Calendário*, onde introduzes os resultados. A lista à direita mostra quantos jogos já foram disputados. O caixote do lixo apaga uma fase com todos os jogos e resultados (é pedida confirmação).' },
            { type: 'p', text: 'Podes criar várias fases num torneio. Cada fase nova usa **todas as inscrições prontas** pela ordem atual: inscrições em espera e equipas sem jogadores suficientes ficam de fora (o separador *Calendário* diz-te quantas).' },
            { type: 'soon', text: 'Criar uma eliminatória a partir dos apurados de uma fase de grupos (ex. 1.º do grupo A contra 2.º do grupo B) chega em breve.' },
          ],
        },
        {
          id: 'scores',
          title: 'Introduzir resultados',
          blocks: [
            { type: 'p', text: 'Abre o separador da fase e **toca num jogo**. A janela de resultado adapta-se ao desporto e ao formato:' },
            { type: 'list', items: [
              '**Resultado** (futebol, basquetebol, dardos, esports, EA FC, pontos do Americano, ...): introduz os dois números.',
              '**Sets** (padel, ténis, ténis de mesa, badminton, voleibol): introduz os jogos de cada set; usa *Adicionar set* para mais sets. Um super tie-break introduz-se como último set (ex. 10–8).',
              '**Vitória / empate / derrota** (xadrez): toca no vencedor ou em *Empate*.',
            ] },
            { type: 'p', text: 'Depois escolhe:' },
            { type: 'list', items: [
              '**Guardar ao vivo**: o jogo está a decorrer. Quem acompanha vê o resultado atual e um *AO VIVO* vermelho; o jogo aparece também em *Agora ao vivo*. Resultados ao vivo ainda não contam para a classificação.',
              '**Resultado final**: o jogo terminou e conta para a classificação. Numa eliminatória, o vencedor passa automaticamente para o jogo seguinte.',
              '**Repor**: volta a não disputado; o resultado é apagado.',
            ] },
            { type: 'p', text: 'Se *Resultado final* estiver desativado, o resultado não está completo: por exemplo só um set num melhor de 3, ou um empate onde não pode haver empates.' },
            { type: 'p', text: '**Empates na eliminatória** (ex. penáltis): introduz o empate (ex. 1–1) e escolhe o vencedor nos botões que aparecem.' },
            { type: 'p', text: '**Erros**: abre o jogo outra vez e guarda o resultado certo. A classificação atualiza-se logo e, numa eliminatória, passa o participante certo para o jogo seguinte.' },
            { type: 'warn', text: 'Numa eliminatória, corrige um resultado **antes** de o jogo seguinte ser disputado. Caso contrário, esse jogo mantém o resultado apesar de um dos jogadores ter mudado.' },
            { type: 'tip', text: 'Um jogo cujos adversários ainda não se conhecem (ex. a final antes das meias-finais) não pode receber resultado; aparece uma mensagem.' },
          ],
        },
        {
          id: 'status',
          title: 'Estado do torneio',
          blocks: [
            { type: 'p', text: 'No topo da página de organização defines o estado: **Rascunho**, **Inscrições**, **Ao vivo** ou **Terminado**. Aparece em *Os meus torneios* (os torneios ao vivo ficam em destaque). Os jogadores só se podem inscrever enquanto o estado for **Inscrições**, e só podem editar ou sair antes de o torneio estar **Ao vivo**. Fora isso, o estado não bloqueia nada: podes sempre editar e introduzir resultados.' },
          ],
        },
        {
          id: 'organisers',
          title: 'Organizadores e árbitros',
          blocks: [
            { type: 'p', text: 'Cada torneio tem pessoas com um de três papéis:' },
            { type: 'table', head: ['Papel', 'Pode'], rows: [
              ['Dono', 'Tudo, incluindo apagar o torneio. Quem cria o torneio é o dono e não pode ser removido.'],
              ['Admin', 'Tudo exceto apagar o torneio: participantes, fases, resultados, estado.'],
              ['Árbitro', 'Só introduzir e corrigir resultados.'],
            ] },
            { type: 'soon', text: 'Convidar admins e árbitros a partir da aplicação chega em breve. As permissões já são garantidas pela base de dados.' },
          ],
        },
        {
          id: 'delete',
          title: 'Apagar um torneio',
          blocks: [
            { type: 'p', text: 'Abre o torneio, vai a **Partilhar → Zona de perigo → Apagar torneio** e confirma. O torneio, os participantes, as fases e todos os resultados são apagados para sempre e o link público deixa de funcionar. Só o dono o pode fazer.' },
          ],
        },
      ],
    },
    {
      id: 'registration',
      title: 'Jogadores e inscrições',
      icon: 'account',
      sections: [
        {
          id: 'self-registration',
          title: 'Os jogadores inscrevem-se sozinhos',
          blocks: [
            { type: 'p', text: 'Em vez de escreveres todos os nomes, podes deixar os jogadores **inscreverem-se com a própria conta**. Abrem um link de inscrição, entram ou criam uma conta gratuita e ficam no torneio. Tu decides quem se pode inscrever, se aprovas cada inscrição e quantas vagas há.' },
            { type: 'table', head: ['Quem se pode inscrever?', 'O que significa'], rows: [
              ['Fechadas', 'Só tu adicionas participantes, pelo nome. (Por omissão)'],
              ['Só por convite', 'Os jogadores precisam de um link ou código de convite teu.'],
              ['Abertas', 'Qualquer pessoa com o link se pode inscrever.'],
            ] },
            { type: 'p', text: '**Uma inscrição é** um jogador, uma dupla ou uma equipa, conforme o desporto. Os jogadores individuais inscrevem-se sozinhos. Nas duplas e equipas, o primeiro jogador cria a equipa e convida os outros, que entram cada um com a própria conta (vê *Equipas e duplas*).' },
            { type: 'tip', text: 'Podes misturar as duas formas: adicionar alguns nomes à mão e deixar outros inscreverem-se sozinhos, a não ser que ligues *Conta obrigatória*.' },
          ],
        },
        {
          id: 'registration-setup',
          title: 'Configurar as inscrições',
          blocks: [
            { type: 'steps', items: [
              'Abre o teu torneio e vai ao separador **Inscrições**.',
              'Em **Quem se pode inscrever?** escolhe *Só por convite* ou *Abertas*.',
              'Confirma **Uma inscrição é** (jogador, dupla ou equipa). Para equipas, define o mínimo e o máximo de jogadores por equipa.',
              'Opcional: define **Máx. de inscrições** e liga **Aprovar cada inscrição**, **Conta obrigatória** ou **Mostrar equipas com vagas**.',
              'Carrega em **Abrir inscrições**. O estado do torneio passa a *Inscrições*; a partir daí os jogadores podem inscrever-se.',
              'Partilha o link de inscrição ou os códigos de convite (vê a secção seguinte). Quando estiverem todos, carrega em **Fechar inscrições** ou muda o estado para *Ao vivo*.',
            ] },
            { type: 'warn', text: 'Depois de haver jogadores inscritos, o tipo de inscrição (jogador, dupla ou equipa) já não pode mudar.' },
          ],
        },
        {
          id: 'invites',
          title: 'Links de inscrição e códigos de convite',
          blocks: [
            { type: 'p', text: 'Com inscrições **Abertas** há um link de inscrição com código QR no separador *Inscrições*. Quem o tiver pode inscrever-se.' },
            { type: 'p', text: 'Com **Só por convite**, cria **códigos de convite** com *Novo convite*. Cada código tem o seu link e código QR; os jogadores também podem escrever o código na página de inscrição. O código ativo mais recente aparece com um código QR grande.' },
            { type: 'list', items: [
              '**Máx. de utilizações**: o código deixa de funcionar depois de tantos jogadores se inscreverem com ele.',
              '**Expira**: nunca, ou ao fim de 1, 7 ou 30 dias.',
              '**Desativa** um código quando quiseres (e volta a ativá-lo) ou apaga-o. Quem já se inscreveu continua inscrito.',
            ] },
            { type: 'tip', text: 'Com inscrições abertas, o ecrã grande mostra *Lê para te inscreveres* em vez do código QR da página ao vivo. Os códigos de convite nunca aparecem no ecrã grande.' },
          ],
        },
        {
          id: 'joining',
          title: 'Inscrever-se como jogador',
          blocks: [
            { type: 'steps', items: [
              'Abre o link de inscrição ou lê o código QR.',
              'Ainda não entraste? Carrega em **Criar conta** ou **Já tenho conta**. Depois de entrares (também pelo link do email) voltas automaticamente à mesma página.',
              'Se for pedido, introduz o **código de convite**.',
              'Inscreves-te com o **nome do teu perfil** (em torneios online indica também a gamertag e a plataforma) e carregas em **Inscrever-me**. Em duplas e equipas: cria uma equipa ou entra numa.',
              'Pronto. A página mostra agora a tua inscrição e atualiza-se em direto, por exemplo assim que a organização te aceitar.',
            ] },
            { type: 'table', head: ['Vês', 'O que significa'], rows: [
              ['Estás inscrito!', 'A tua inscrição está feita e vais entrar no calendário.'],
              ['À espera da organização', 'A organização aprova cada inscrição e ainda não decidiu.'],
              ['A tua equipa precisa de mais jogadores', 'A tua equipa ainda não tem jogadores suficientes. Envia o link da equipa aos teus colegas.'],
              ['A tua inscrição foi rejeitada', 'A organização não aceitou a inscrição. Não te podes voltar a inscrever neste torneio.'],
            ] },
            { type: 'p', text: 'Enquanto o torneio não começar, podes **editar** o nome da equipa (ou a tua gamertag) e **sair**. Quando estiver *Ao vivo*, a inscrição fica fixa.' },
            { type: 'p', text: 'Na página pública vês *Estás inscrito como …* com o botão *Gerir inscrição*, e *Os meus torneios* mostra os torneios em que te inscreveste em **Onde jogo**.' },
          ],
        },
        {
          id: 'teams',
          title: 'Equipas e duplas',
          blocks: [
            { type: 'steps', items: [
              'O primeiro jogador escolhe **Criar equipa**, indica o nome da equipa e inscreve-se.',
              'Recebe um **link da equipa** com código QR e envia-o aos colegas.',
              'Cada colega abre o link da equipa, entra com a **própria conta** e carrega em *Entrar*.',
              'A equipa fica completa quando tiver jogadores suficientes (dupla: 2; equipa: o mínimo definido pela organização).',
            ] },
            { type: 'list', items: [
              'Com **Mostrar equipas com vagas**, os jogadores também podem escolher uma equipa de uma lista na página de inscrição, sem precisarem do link da equipa.',
              'Uma equipa nunca aceita mais jogadores do que o máximo. Cada jogador só pode estar numa inscrição por torneio.',
              'Os jogadores podem sair da equipa antes de o torneio começar. Quando sai o último jogador, a equipa é apagada.',
            ] },
            { type: 'p', text: 'Como organizador, abre o menu de jogadores ao lado de uma equipa no separador *Participantes* para copiar o link da equipa, **mover** um jogador para outra equipa com vaga ou **retirar** um jogador. Retirar o último jogador apaga a equipa.' },
          ],
        },
        {
          id: 'approval',
          title: 'Aprovar inscrições',
          blocks: [
            { type: 'p', text: 'Com **Aprovar cada inscrição** ligado, as novas inscrições ficam à tua espera. Aparecem no separador *Participantes* em **À espera de aprovação**, e o separador mostra uma marca como *+2*.' },
            { type: 'list', items: [
              '**Aceitar**: a inscrição fica confirmada e visível na página pública.',
              '**Rejeitar**: a inscrição é recusada. Jogadores rejeitados não se podem voltar a inscrever; usa *Voltar a pôr em espera* para anular, ou apaga a inscrição para os deixares tentar de novo.',
              'As inscrições em espera ou rejeitadas só são visíveis para ti e para os jogadores dessa inscrição.',
            ] },
            { type: 'warn', text: 'O calendário só usa inscrições **confirmadas e completas**. Inscrições em espera e equipas sem jogadores suficientes ficam de fora; o separador *Calendário* diz-te quantas.' },
            { type: 'soon', text: 'Convites por email, entrada com Google ou Apple e check-in no dia do torneio estão para breve.' },
          ],
        },
      ],
    },
    {
      id: 'formats',
      title: 'Formatos de torneio',
      icon: 'sitemap',
      sections: [
        {
          id: 'choose-format',
          title: 'Que formato devo escolher?',
          blocks: [
            { type: 'table', head: ['Situação', 'Boa escolha'], rows: [
              ['Todos devem jogar contra todos, há tempo', 'Liga / grupos (um grupo)'],
              ['Muitos participantes, pouco tempo, classificação justa', 'Grupos (vários grupos)'],
              ['Pouco tempo, um vencedor claro, finais emocionantes', 'Eliminatória'],
              ['Muitos jogadores, poucas rondas, classificação justa (xadrez, cartas, esports)', 'Sistema suíço'],
              ['Noite social de padel, voleibol de praia ou pares, classificação individual', 'Americano'],
              ['Como o Americano, mas com jogos equilibrados ao longo da noite', 'Mexicano'],
            ] },
            { type: 'p', text: 'Os formatos disponíveis dependem do desporto; o mais habitual vem pré-selecionado.' },
          ],
        },
        {
          id: 'round-robin',
          title: 'Liga / grupos (todos contra todos)',
          blocks: [
            { type: 'p', text: 'Cada participante joga contra todos os outros do seu grupo. A classificação define a ordem final.' },
            { type: 'p', text: '**Opções**' },
            { type: 'list', items: [
              '**Número de grupos**: 1 = uma liga. Com mais grupos, os participantes são distribuídos por **sorteio em serpentina** segundo as cabeças de série, para que os mais fortes fiquem em grupos diferentes.',
              '**Voltas**: quantas vezes se defrontam (1–4). Com 2 voltas, casa e fora trocam na segunda.',
              '**Apurados por grupo**: os N primeiros de cada grupo ficam marcados com um ponto na classificação.',
            ] },
            { type: 'example', title: 'Sorteio em serpentina: 8 participantes, 2 grupos', lines: [
              'Grupo A: cabeças de série 1, 4, 5, 8',
              'Grupo B: cabeças de série 2, 3, 6, 7',
            ] },
            { type: 'p', text: '**Quantos jogos?** Por grupo e volta: n × (n − 1) / 2 jogos em n − 1 rondas (n rondas se n for ímpar; nesse caso alguém descansa em cada ronda). 6 participantes = 15 jogos em 5 rondas; 10 participantes = 45 jogos em 9 rondas.' },
            { type: 'p', text: 'Ninguém joga duas vezes na mesma ronda e os jogos em casa e fora ficam equilibrados.' },
          ],
        },
        {
          id: 'knockout',
          title: 'Eliminatória',
          blocks: [
            { type: 'p', text: 'Quem perde sai; o vencedor de cada jogo avança até à final.' },
            { type: 'list', items: [
              'O quadro tem **cabeças de série**: o n.º 1 joga contra o mais fraco, e o n.º 1 e o n.º 2 só se podem encontrar na final.',
              'Se o número de participantes não for 4, 8, 16, 32, ... os **melhores ficam isentos** e começam na 2.ª ronda. Os jogos de isenção ficam concluídos automaticamente.',
              'Opção **Jogo de 3.º lugar**: os dois derrotados das meias-finais defrontam-se.',
              'Os vencedores (e os derrotados das meias-finais para o 3.º lugar) **passam automaticamente para o jogo seguinte**.',
              'Não há empates: num empate escolhes o vencedor (penáltis, prolongamento, ...).',
            ] },
            { type: 'example', title: '6 participantes', lines: [
              'Quadro de 8 → cabeças de série 1 e 2 ficam isentas',
              '1.ª ronda: 4 contra 5, 3 contra 6',
              'Meias-finais: 1 contra vencedor 4/5, 2 contra vencedor 3/6',
              'Final (+ jogo de 3.º lugar opcional)',
            ] },
            { type: 'p', text: 'As rondas recebem nomes automaticamente: … Quartos de final, Meias-finais, Final.' },
          ],
        },
        {
          id: 'double-elimination',
          title: 'Dupla eliminação',
          blocks: [
            { type: 'soon', text: 'A dupla eliminação (só sai quem perde duas vezes; quadro de vencedores e de vencidos) chega em breve. Já aparece na lista, mas ainda não pode ser escolhida.' },
          ],
        },
        {
          id: 'swiss',
          title: 'Sistema suíço',
          blocks: [
            { type: 'p', text: 'Um número fixo de rondas em que jogadores com pontuação semelhante se defrontam, sem ninguém ser eliminado. Dá uma classificação justa com muito menos jogos do que uma liga completa; é o padrão no xadrez.' },
            { type: 'list', items: [
              'A **1.ª ronda** junta vizinhos na ordem: 1 contra 2, 3 contra 4, ...',
              'Quando **todos os jogos da ronda terminarem**, carrega em **Sortear próxima ronda** no separador *Calendário*. A ronda seguinte junta jogadores que estão lado a lado na classificação atual e **nunca repete o mesmo par**.',
              'Com um número ímpar, o jogador mais mal classificado que ainda não ficou isento descansa.',
              'Define o **número de rondas** ao criar a fase. Regra prática: log₂ do número de jogadores, arredondado para cima (8 jogadores → 3 rondas, 16 → 4, 30 → 5).',
            ] },
            { type: 'warn', text: 'Por agora, a isenção não dá pontos. Se as tuas regras dão um ponto por isenção, soma-o tu na classificação final.' },
          ],
        },
        {
          id: 'americano',
          title: 'Americano (padel e pares)',
          blocks: [
            { type: 'p', text: 'Um formato social de pares com **classificação individual**. Introduz os jogadores individualmente (tipo *Jogador*). Em cada ronda os parceiros mudam, de modo que **todos jogam exatamente uma vez com cada um dos outros**.' },
            { type: 'list', items: [
              'Precisa de um **múltiplo de 4 jogadores**: 4, 8, 12, 16, ...',
              'Com n jogadores: n − 1 rondas, n / 4 jogos (courts) por ronda, e todos jogam em todas as rondas.',
              'Cada jogo vai até um número de pontos combinado (muitas vezes 16, 21 ou 24). Introduz os pontos das duas duplas; o empate (ex. 12–12) é permitido.',
              '**Classificação**: total de pontos marcados por cada jogador (os dois parceiros recebem os pontos da dupla), depois diferença de pontos, depois vitórias.',
            ] },
            { type: 'example', title: '8 jogadores', lines: [
              '7 rondas × 2 courts = 14 jogos',
              'Cada jogador faz 7 jogos com 7 parceiros diferentes',
            ] },
          ],
        },
        {
          id: 'mexicano',
          title: 'Mexicano (padel e pares)',
          blocks: [
            { type: 'p', text: 'Como o Americano (jogadores individuais, pontos por jogo, classificação individual), mas cada ronda é sorteada **a partir da classificação atual**, para que os jogos fiquem equilibrados.' },
            { type: 'list', items: [
              'Precisa de um **múltiplo de 4 jogadores**.',
              'Os jogadores são agrupados em quatro pela classificação: 1–4 no court 1, 5–8 no court 2, ... Em cada court jogam **n.º 1 + n.º 4 contra n.º 2 + n.º 3**.',
              'A 1.ª ronda usa a ordem dos participantes. Para um início aleatório, baralha a ordem primeiro.',
              'Quando a ronda terminar, carrega em **Sortear próxima ronda**. Define o número de rondas ao criar a fase.',
            ] },
          ],
        },
      ],
    },
    {
      id: 'rules',
      title: 'Desportos, pontuação e classificações',
      icon: 'trophy',
      sections: [
        {
          id: 'sports',
          title: 'Desportos suportados',
          blocks: [
            { type: 'p', text: 'Cada desporto traz valores por omissão. Os pontos podem ser alterados ao criar o torneio; o resto segue o desporto.' },
            { type: 'generated', name: 'sports' },
            { type: 'p', text: 'O teu desporto não está na lista? Escolhe **Outro**: oferece todos os formatos, usa números e permite empates.' },
          ],
        },
        {
          id: 'scoring-kinds',
          title: 'Como os resultados são avaliados',
          blocks: [
            { type: 'list', items: [
              '**Resultado**: ganha o número mais alto; igualdade é empate se o desporto o permitir. Golos, pontos, legs ou mapas contam como "marcados" na classificação.',
              '**Sets**: ganha o set quem tiver mais jogos; um set com jogos iguais é ignorado. Ganha o jogo quem chegar primeiro à maioria dos sets (2 num melhor de 3). Na classificação, os sets contam como "marcados" e "sofridos".',
              '**Vitória / empate / derrota**: só conta o desfecho (xadrez: 1 ponto pela vitória, ½ pelo empate).',
            ] },
            { type: 'p', text: 'O Americano e o Mexicano usam sempre pontos por jogo, seja qual for o desporto.' },
          ],
        },
        {
          id: 'standings',
          title: 'Ler a classificação',
          blocks: [
            { type: 'table', head: ['Coluna', 'Significado'], rows: [
              ['#', 'Posição. Quem estiver igual em todos os critérios partilha a posição (1, 2, 2, 4).'],
              ['J', 'Jogos disputados (só terminados).'],
              ['V / E / D', 'Vitórias, empates, derrotas.'],
              ['Golos', 'Marcados : sofridos (escondido em ecrãs pequenos).'],
              ['+/-', 'Diferença.'],
              ['Pts', 'Pontos.'],
            ] },
            { type: 'p', text: 'No Americano e no Mexicano aparecem *J*, *V* e **Pontos** (total de pontos marcados). Só contam jogos com **resultado final**; resultados ao vivo não.' },
          ],
        },
        {
          id: 'tiebreakers',
          title: 'Critérios de desempate',
          blocks: [
            { type: 'p', text: 'Quando há igualdade pontual, aplicam-se os critérios do desporto por ordem até haver desempate:' },
            { type: 'generated', name: 'tiebreakers' },
            { type: 'example', title: 'Exemplo de confronto direto (futebol)', lines: [
              'A e B têm ambos 4 pontos; A tem melhor diferença de golos.',
              'B ganhou o jogo contra A → B fica à frente, porque o confronto direto vem antes da diferença.',
            ] },
          ],
        },
      ],
    },
    {
      id: 'live',
      title: 'Ao vivo e partilha',
      icon: 'broadcast',
      sections: [
        {
          id: 'realtime',
          title: 'Como funciona o "ao vivo"',
          blocks: [
            { type: 'p', text: 'Cada página do Tournue aberta está ligada ao torneio. Quando alguém guarda um resultado, adiciona um participante ou cria uma fase, **todas as páginas abertas atualizam-se em menos de um segundo**: telemóveis, o ecrã grande e outros organizadores.' },
            { type: 'list', items: [
              'A etiqueta **Ao vivo** indica que a página está ligada. *A ligar…* significa que está a voltar a ligar (ex. depois de o telemóvel ter estado em repouso); o que perdeu é carregado automaticamente.',
              '**"12 a ver"** é o número de páginas abertas neste torneio, incluindo as dos organizadores.',
              'Vários organizadores podem introduzir resultados ao mesmo tempo em dispositivos diferentes.',
            ] },
          ],
        },
        {
          id: 'share',
          title: 'Partilhar com jogadores e adeptos',
          blocks: [
            { type: 'p', text: 'No separador **Partilhar** encontras o link público, um **código QR**, um botão para copiar e botões para abrir a página ao vivo e o ecrã grande.' },
            { type: 'tip', text: 'Imprime o código QR e afixa-o à entrada ou em cada court. Os adeptos leem-no e acompanham todos os resultados sem instalar nada.' },
          ],
        },
        {
          id: 'public-page',
          title: 'A página pública ao vivo',
          blocks: [
            { type: 'p', text: 'O que jogadores e adeptos veem (sem conta):' },
            { type: 'list', items: [
              'Nome, desporto, local, hora de início e descrição.',
              '**Agora ao vivo**: todos os jogos a decorrer.',
              'Um separador por fase com as **classificações** de cada grupo e todos os **jogos por ronda**, ou o **quadro** numa eliminatória. A fase mais recente abre primeiro.',
            ] },
          ],
        },
        {
          id: 'big-screen',
          title: 'Modo ecrã grande',
          blocks: [
            { type: 'p', text: 'Feito para uma TV ou projetor no local: abre **Partilhar → Ecrã grande**, ou acrescenta **/screen** ao link público.' },
            { type: 'list', items: [
              'Mostra a fase que está a ser jogada (a primeira com jogos por disputar).',
              'Liga e grupos: **classificações** ao lado de **A seguir** (jogos ao vivo primeiro) e dos **últimos resultados**.',
              'Eliminatória: o **quadro** completo.',
              'Um **código QR** no canto para o público acompanhar no telemóvel. Com as inscrições abertas a todos, passa a *Lê para te inscreveres*.',
              'Atualiza-se sozinho; não é preciso mexer durante o evento.',
            ] },
            { type: 'tip', text: 'Carrega em F11 (ou usa o modo de ecrã inteiro do navegador) para esconder as barras do navegador.' },
          ],
        },
        {
          id: 'online',
          title: 'Torneios online (EA FC, esports, xadrez)',
          blocks: [
            { type: 'p', text: 'Escolhe **Online** ao criar o torneio e indica a plataforma (ex. PS5, Xbox, PC, Discord). Partilha o link com os jogadores; eles comunicam-te os resultados e tu introduzes.' },
            { type: 'soon', text: 'Os jogadores introduzirem os próprios resultados, com confirmação do adversário, chega em breve.' },
          ],
        },
      ],
    },
    {
      id: 'more',
      title: 'Definições e perguntas frequentes',
      icon: 'help',
      sections: [
        {
          id: 'language-theme',
          title: 'Idioma e tema',
          blocks: [
            { type: 'p', text: 'Escolhe o idioma (English, Deutsch, Português) e o tema (*Sistema*, *Claro* ou *Escuro*). *Sistema* segue a definição do teu dispositivo. As duas escolhas ficam guardadas no teu dispositivo.' },
            { type: 'list', items: [
              '**Com sessão iniciada**: clica no teu avatar (canto superior direito) e abre *Tema* ou *Idioma*.',
              '**Sem sessão iniciada**: no computador, usa o **sol/lua** (tema) e o **globo** (idioma) na barra de cima; no telemóvel, abre o menu (☰).',
            ] },
          ],
        },
        {
          id: 'faq',
          title: 'Perguntas frequentes',
          blocks: [
            { type: 'table', head: ['Pergunta', 'Resposta'], rows: [
              ['Tenho um número ímpar de participantes.', 'Liga e sistema suíço: alguém descansa em cada ronda. Eliminatória: os melhores ficam isentos. Americano e Mexicano precisam de um múltiplo de 4; junta um suplente ou usa outro formato.'],
              ['Um jogador chegou atrasado.', 'Adiciona-o em *Participantes* e depois apaga e volta a criar a fase. Isso apaga os resultados dela, por isso faz antes de haver resultados.'],
              ['Uma equipa desiste a meio da liga.', 'Introduz os jogos que faltam como derrotas com o resultado de falta de comparência habitual (ex. 0–3), ou deixa-os por disputar.'],
              ['Posso fazer grupos e depois eliminatória?', 'Podes criar várias fases, mas a eliminatória com os apurados dos grupos ainda não é automática (em breve).'],
              ['Posso definir horários e courts?', 'Ainda não; um calendário automático com courts e horários chega em breve.'],
              ['Posso mudar o nome ou as regras depois de criar?', 'Ainda não na aplicação. Cria um torneio novo se algo importante estiver errado.'],
              ['Funciona sem internet?', 'Precisas de ligação para guardar resultados. Depois de uma falha de ligação, a página volta a ligar e recupera tudo automaticamente.'],
              ['Quem assiste precisa de conta ou de uma app?', 'Não. Basta um navegador e o link (ou código QR).'],
              ['Os jogadores podem inscrever-se sozinhos?', 'Sim. No separador *Inscrições* escolhe *Só por convite* ou *Abertas*, abre as inscrições e partilha o link. Vê *Jogadores e inscrições*.'],
            ] },
          ],
        },
        {
          id: 'coming-soon',
          title: 'Em breve',
          blocks: [
            { type: 'list', items: [
              'Eliminatória a partir dos apurados dos grupos',
              'Dupla eliminação',
              'Calendário automático com courts / campos e horários',
              'Convidar admins e árbitros',
              'Check-in dos participantes no dia do torneio',
              'Convites por email e entrada com Google / Apple',
              'Jogadores introduzem os próprios resultados (torneios online)',
              'Editar detalhes e regras do torneio depois de criado',
              'Diretório público de torneios, logótipo e cores do organizador',
              'Notificações ("o teu jogo é o próximo no court 3")',
            ] },
          ],
        },
      ],
    },
  ],
}

export default pt
