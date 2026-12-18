/* Vale de Jade lore: chronicle pages, conversation topics, echoes and greetings.
   Pure data plus small helpers, independent of rendering, so it can be tested in Node. */
(function (root) {
  "use strict";

  // Chronicle pages, in reading order. `hint` tells the player where a locked page is found.
  const pages = [
    {
      id: "prologo",
      title: "O vento que trouxe você",
      text: "Há mil anos, o Vale de Jade deixou o chão e subiu acima das nuvens para fugir de uma sombra. Agora uma névoa sobe pelas pontes, e quem a respira começa a esquecer. Você acordou no santuário sem saber como chegou.",
      hint: "Começo da jornada.",
    },
    {
      id: "era-chao",
      title: "Quando o vale tocava o chão",
      text: "Antes das nuvens, o vale ficava ao pé da Montanha de Jade, entre pomares e rios. Dentro da montanha batia o Coração de Jade, um cristal que guardava tudo o que o povo lembrava: nomes, canções, caminhos.",
      hint: "Uma contadora de histórias na praça da capital.",
    },
    {
      id: "eclipse",
      title: "O Longo Eclipse",
      text: "Um dia a sombra cobriu o sol e não foi mais embora. Onde tocava, as coisas esqueciam o que eram: rios esqueciam o mar, feras esqueciam o dono, pessoas esqueciam o próprio nome. Os sábios a chamaram de Esquecimento.",
      hint: "Uma contadora de histórias na praça da capital.",
    },
    {
      id: "ascensao",
      title: "A Ascensão",
      text: "A Imperatriz Shen reuniu quatro sábios e cantou com eles ao Coração de Jade. O Coração respondeu: arrancou o vale do chão e o ergueu acima das nuvens, onde a sombra não alcançava. A canção custou a voz dos cinco.",
      hint: "Uma contadora de histórias na praça da capital.",
    },
    {
      id: "ecos",
      title: "Os Cinco Ecos",
      text: "Raiz, Brasa, Geada, Crepúsculo e Aurora. Cada sábio deixou sua voz presa num cristal, repetindo um verso da Canção da Aurora. Ninguém sabe de quem era a quinta voz. Dizem que quem ouvir os cinco versos ouve a canção inteira.",
      hint: "O monge do pagode da capital.",
    },
    {
      id: "coracao",
      title: "O Coração de Jade",
      text: "O Coração ainda bate sob as Ruínas Celestes. As memórias de cristal são lascas dele: brilham quando alguém se lembra de algo com força. Mei acredita que o Coração está cansado, não morto.",
      hint: "A cronista das ruínas, a oeste do santuário.",
    },
    {
      id: "colossos",
      title: "Os quatro colossos",
      text: "Para segurar a sombra lá embaixo, a corte esculpiu quatro colossos da própria montanha. Um ficou guardando o Coração, nas Ruínas Celestes. Os outros três foram postos na borda norte, onde as ilhas ficam mais perto da escuridão.",
      hint: "A vigia do último acampamento, ao norte.",
    },
    {
      id: "nevoa",
      title: "De onde vem a névoa",
      text: "Mil anos de guarda racharam os colossos do norte. Pelas rachaduras a sombra respira, e esse sopro é a névoa. Ela não fere: faz esquecer. Por isso os espíritos se perdem e as feras atacam quem passa.",
      hint: "O mentor do santuário.",
    },
    {
      id: "farois",
      title: "Os faróis das nuvens",
      text: "Na Era das Nuvens, os faróis ligavam as ilhas com luz para que nenhum barco se perdesse sobre o vazio. Um farol só acende se outro lhe responder. O ofício de guardar os faróis passa de mãe para filha.",
      hint: "A guardiã dos faróis, na segunda faixa ao norte.",
    },
    {
      id: "festival",
      title: "O festival das lanternas",
      text: "Todo ano, no dia da Ascensão, a capital acende uma lanterna para cada pessoa que deve ser lembrada. Enquanto ela brilha, o nome não se perde. Quando a névoa chegou, as lanternas foram as primeiras a apagar.",
      hint: "A governadora da Cidade de Jade.",
    },
    {
      id: "corte",
      title: "A corte perdida",
      text: "O selo, o leque e o espelho eram da Imperatriz Shen, que nunca mais foi vista depois da Ascensão. A corte espalhou os três objetos pelas ilhas antigas, para que a memória dela não ficasse num lugar só.",
      hint: "O antiquário da capital, depois de recuperar as relíquias.",
    },
    {
      id: "frota",
      title: "A frota celeste",
      text: "A capital já teve cem barcos de vela, movidos a lascas do Coração. Hoje resta um, o Garça de Jade, ancorado junto à muralha leste. Sem os faróis acesos, nenhum piloto se arrisca muito longe.",
      hint: "A piloto do barco celeste, na praça da capital.",
    },
    {
      id: "abaixo",
      title: "O que há sob as nuvens",
      text: "Ninguém desceu e voltou para contar. Os pilotos dizem que, nas noites limpas, dá para ver luzes lá embaixo. Pode ser a sombra. Pode ser gente que ainda se lembra de nós.",
      hint: "A piloto do barco celeste, depois que os faróis voltarem a brilhar.",
    },
    {
      id: "verso-raiz",
      title: "Verso da Raiz",
      text: "«Lembra a raiz o que a chuva esqueceu, / guarda no escuro o verde que foi teu.» A primeira voz era de um jardineiro que plantou o bosque inteiro com as próprias mãos.",
      hint: "Um eco perto do primeiro acampamento ao norte.",
    },
    {
      id: "verso-brasa",
      title: "Verso da Brasa",
      text: "«Lembra a areia o calor de cada mão, / brasa pequena acende a escuridão.» A segunda voz era de uma ferreira. Bo jura que ainda ouve o martelo dela quando o vento sopra do deserto.",
      hint: "Um eco perto do acampamento da segunda faixa.",
    },
    {
      id: "verso-geada",
      title: "Verso da Geada",
      text: "«Lembra o gelo o rosto de quem passou, / cada reflexo é um nome que ficou.» A terceira voz era de um poeta que escrevia nomes no gelo para que ninguém fosse esquecido.",
      hint: "Um eco perto do acampamento da terceira faixa.",
    },
    {
      id: "verso-crepusculo",
      title: "Verso do Crepúsculo",
      text: "«Lembra a sombra que também já foi luz, / quem teme o fim não vê o que conduz.» A quarta voz era da única sábia que tentou conversar com a sombra, em vez de fugir dela.",
      hint: "Um eco nas Terras do Eclipse, a última faixa.",
    },
    {
      id: "verso-aurora",
      title: "Verso da Aurora",
      text: "«Se tudo esquece, alguém há de lembrar: / canta comigo e o céu volta a clarear.» A quinta voz era a da própria Imperatriz Shen. Ela nunca desapareceu: ficou no santuário, esperando alguém ouvir a canção inteira.",
      hint: "No santuário, depois de ouvir os outros quatro ecos.",
    },
    {
      id: "ultimo",
      title: "O último verso",
      text: "A canção nunca precisou de uma sexta voz. Precisava de alguém que a ouvisse inteira e não a esquecesse. Com os colossos em paz, o vale volta a lembrar, e o vento que trouxe você pode, enfim, descansar.",
      hint: "O mentor do santuário, ao fim da campanha.",
    },
    {
      id: "esquecimento",
      title: "O Esquecimento",
      text: "A sombra nunca quis destruir o vale. Ela é o que sobra quando ninguém lembra: fome de nomes, de cores, de canções. Os colossos a seguraram por mil anos. Bastou alguém que lembrasse de tudo para fazê-la dormir.",
      hint: "Vença a sombra no Altar do Eclipse.",
    },
  ];

  // The five echoes of the Song of Dawn. Positions are world coordinates; the four
  // northern ones sit beside the camps of the central bridge column.
  const echoes = [
    { id: 0, page: "verso-raiz", name: "Eco da Raiz", color: "#9fe0a2", x: -12, z: -72 },
    { id: 1, page: "verso-brasa", name: "Eco da Brasa", color: "#ffc58a", x: -12, z: -148 },
    { id: 2, page: "verso-geada", name: "Eco da Geada", color: "#bfeeff", x: -12, z: -224 },
    { id: 3, page: "verso-crepusculo", name: "Eco do Crepúsculo", color: "#d1b2ff", x: -12, z: -300 },
    { id: 4, page: "verso-aurora", name: "Eco da Aurora", color: "#ffe9a8", x: 0, z: -16.2, needs: 4 },
  ];

  // Optional questions per inhabitant. `after` is a quest that must be done first.
  // Answers stay short: two or three sentences at most.
  const topics = {
    yun: [
      { ask: "De onde vem a névoa?", page: "nevoa", text: "Dos colossos do norte. Eles seguram a sombra há mil anos, e as rachaduras deixam escapar o sopro dela. Quem respira esquece um pouco de si." },
      { ask: "Por que o vento me trouxe?", page: "ultimo", after: "dawn", text: "A canção nunca pediu uma nova voz, criança. Pedia alguém que a ouvisse inteira e se lembrasse. Você lembrou. Agora o vento pode descansar." },
    ],
    lin: [
      { ask: "O que a floresta lembra?", text: "As árvores mais velhas viram o chão de perto. Quando a névoa passa, elas se fecham, e os lobos ficam sem saber onde é casa." },
    ],
    mei: [
      { ask: "O que são as memórias de cristal?", page: "coracao", text: "Lascas do Coração de Jade. Ele ainda bate sob estas ruínas. Cansado, eu acho. Não morto." },
      { ask: "O que era aquele colosso?", after: "heart", text: "O quarto guardião, o que ficou junto ao Coração. A névoa o confundiu, mas ele não estava mau. Estava esquecido." },
    ],
    aya: [
      { ask: "Por que desenhar mapas?", text: "Um caminho que ninguém desenha é um caminho esquecido. Eu desenho para a névoa não apagar nada." },
    ],
    ren: [
      { ask: "O que você viu ao norte?", text: "Feras andando em círculos, como quem esqueceu para onde ia. E, ao longe, sombras grandes demais para serem nuvens." },
    ],
    noor: [
      { ask: "Para que servem os faróis?", page: "farois", text: "Um farol só acende se outro lhe responder. Assim as ilhas conversam e nenhum barco se perde. Minha mãe me ensinou, e a mãe dela antes." },
    ],
    hana: [
      { ask: "Por que «cinco ecos»?", text: "Em honra às cinco vozes da Ascensão. A prova não pede vitória. Pede que você não esqueça de se levantar." },
    ],
    sora: [
      { ask: "O que são os colossos?", page: "colossos", text: "Guardiões esculpidos da montanha para segurar a sombra. Minha família vigia estes três há gerações. Nunca os vi tão rachados." },
    ],
    tao: [
      { ask: "Algum boato?", text: "Dizem que no santuário, perto do templo, às vezes se ouve uma mulher cantando. Eu não ouvi. Mas também não fico lá de noite." },
    ],
    bo: [
      { ask: "De onde vem o jade da forja?", text: "Lascas que caem das ilhas velhas. Jade bom tem memória: a lâmina lembra cada golpe certo que você deu." },
    ],
    lian: [
      { ask: "O que o festival celebra?", page: "festival", text: "A Ascensão. Cada lanterna leva o nome de alguém que não queremos esquecer. Eu acendo uma pela minha avó todo ano." },
    ],
    kai: [
      { ask: "De quem eram as relíquias?", page: "corte", after: "relics", text: "Da Imperatriz Shen. O selo, o leque e o espelho. Ela sumiu depois da Ascensão, e a corte espalhou tudo para que sua memória não ficasse num lugar só." },
    ],
    wei: [
      { ask: "A capital está em perigo?", text: "A muralha segura feras. Névoa ela não segura. Por isso preciso de gente lá fora, nas pontes." },
    ],
    shan: [
      { ask: "Como era o vale no chão?", page: "era-chao", text: "Pomares, rios e uma montanha de jade com um coração dentro. Ele guardava tudo o que lembrávamos, até as receitas da minha bisavó." },
      { ask: "O que foi o Longo Eclipse?", page: "eclipse", text: "Uma sombra cobriu o sol e ficou. Onde tocava, tudo esquecia o que era. Rios, feras, gente. Chamamos de Esquecimento." },
      { ask: "Como o vale subiu?", page: "ascensao", text: "A Imperatriz Shen e quatro sábios cantaram ao Coração, e ele ergueu o vale acima das nuvens. Os cinco deram a voz em troca. Bonito e triste, como toda história boa." },
    ],
    qing: [
      { ask: "Quem foram os Cinco Ecos?", page: "ecos", text: "Raiz, Brasa, Geada, Crepúsculo e Aurora. Suas vozes ficaram presas em cristais, cada uma cantando um verso. Eu medito aqui para não esquecer a canção." },
    ],
    feng: [
      { ask: "Esse barco ainda voa?", page: "frota", text: "O Garça de Jade é o último dos cem. Voa, sim. Mas sem faróis acesos, voar longe é pedir para se perder." },
      { ask: "O que há sob as nuvens?", page: "abaixo", after: "lights", text: "Com os faróis de volta, voei mais baixo do que nunca. Vi luzes lá embaixo, viajante. Luzes acesas de propósito." },
    ],
    mi: [
      { ask: "Você tem medo da névoa?", text: "Eu não! Quer dizer... um pouco. A vó Shan diz que quem conta histórias não esquece. Então eu conto um montão." },
    ],
  };

  // Greetings that replace an inhabitant's opening line once a quest is done.
  // The last matching entry wins.
  const greetings = {
    yun: [
      { after: "yun", text: "Os espíritos do santuário dormem em paz. Mas a névoa vem de mais longe. Lin e Mei sabem por onde começar." },
      { after: "heart", text: "O colosso das ruínas descansou. Aya, aqui no santuário, pode mostrar o caminho para o norte." },
      { after: "crown", text: "O colosso caiu, mas sinto a sombra se mexer sob as nuvens. Ela despertou. Tenho um último pedido." },
      { after: "dawn", text: "Você conseguiu. Sente? Até o vento ficou mais calmo. Sente-se um pouco. Tenho uma última coisa para contar." },
    ],
    lin: [{ after: "lin", text: "O bambuzal voltou a cantar. Os lobos ainda desconfiam, mas já não atacam por medo." }],
    mei: [
      { after: "mei", text: "As memórias falam do guardião ancestral. Eu sabia que esta pedra escondia algo." },
      { after: "heart", text: "O Coração bate mais forte desde que o colosso descansou. Quase consigo ouvir." },
    ],
    ren: [{ after: "hunt", text: "A trilha está mais segura. Pela primeira vez em meses, uma caravana passou sem fugir." }],
    noor: [{ after: "lights", text: "Está vendo? As ilhas voltaram a conversar. Cada farol responde ao outro." }],
    sora: [
      { after: "crown", text: "O colosso caiu, mas a névoa não recuou. Algo maior se mexe sob as nuvens. Volte ao Mestre Yun." },
      { after: "dawn", text: "A névoa recua. Minha família esperou gerações por este dia." },
    ],
    lian: [{ after: "lanterns", text: "A cidade voltou a brilhar. Hoje à noite, cada lanterna leva também o seu nome." }],
    kai: [{ after: "relics", text: "O selo, o leque e o espelho, juntos de novo. Pergunte-me de quem eram." }],
    wei: [{ after: "patrol", text: "As pontes estão abertas. Os guardas falam de você na troca de turno." }],
    shan: [
      { text: "Senta, viajante. As pernas desta velha já não andam muito, mas a memória vai longe." },
      { after: "dawn", text: "Ouvi dizer que a névoa recuou. Um dia vou contar a sua história nesta praça, sabia?" },
    ],
    qing: [
      { text: "Os sinos do pagode tocam sozinhos quando um eco desperta. Faz anos que estão calados." },
      { after: "song", text: "Os sinos tocaram cinco vezes nesta semana. Obrigado por ouvir a canção." },
    ],
    feng: [
      { text: "Está vendo a vela lá fora, além da muralha leste? É o Garça de Jade, o último barco celeste." },
      { after: "lights", text: "Com os faróis acesos, o Garça voa de novo. Faz bem ao coração de uma piloto." },
    ],
    mi: [
      { text: "Você é o viajante que o vento trouxe? Você é mais baixo do que nas histórias." },
      { after: "yun", text: "Disseram que você purificou os espíritos do santuário! Eles brilham? Fazem barulho?" },
      { after: "lanterns", text: "Você acendeu as lanternas! A minha é a azul. Está com o nome do meu gato." },
      { after: "crown", text: "Um colosso! Era grande assim? Maior? Eu sabia!" },
      { after: "dawn", text: "Você venceu a sombra?! Vou contar pra todo mundo. Até pro meu gato." },
    ],
  };

  const pageIds = pages.map((p) => p.id);
  const pageById = (id) => pages.find((p) => p.id === id) || null;
  const doneQuest = (states, id) => !id || (states && states[id] === "done");

  function topicsFor(npcId, states) {
    return (topics[npcId] || []).filter((t) => doneQuest(states, t.after));
  }
  function greetingFor(npcId, states) {
    const list = (greetings[npcId] || []).filter((g) => doneQuest(states, g.after));
    return list.length ? list[list.length - 1].text : null;
  }
  function unreadFor(npcId, states, read) {
    return topicsFor(npcId, states).filter((t) => t.page && !read.includes(t.page)).length;
  }
  // Which echoes can be heard: the Dawn echo waits for the other four.
  function echoReady(echo, heard) {
    return !echo.needs || heard.filter((id) => id !== echo.id).length >= echo.needs;
  }
  function clean(raw) {
    const s = raw && typeof raw === "object" ? raw : {};
    return {
      pages: Array.isArray(s.pages) ? [...new Set(s.pages.filter((id) => pageIds.includes(id)))] : [],
      echoes: Array.isArray(s.echoes)
        ? [...new Set(s.echoes.filter((n) => Number.isInteger(n) && n >= 0 && n < echoes.length))]
        : [],
      prologue: s.prologue === true,
    };
  }

  const api = { pages, echoes, topics, greetings, pageById, topicsFor, greetingFor, unreadFor, echoReady, clean };
  root.JadeLore = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
