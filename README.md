# Vale de Jade — Além das nuvens

Protótipo 3D solo de fantasia oriental, desenvolvido em JavaScript e Three.js.
**Versão 1.5:** revisão completa de combate, missões, interface, mundo e desempenho. Inclui o chefe final no Altar do Eclipse (1.4), música e efeitos sonoros gerados em tempo real (1.3) e a história completa do reino (1.2).

![Santuário da Aurora](previa.png)

## Novidades da 1.5: revisão completa

Cinco frentes de teste (combate, missões e saves, interface, desempenho, mundo e economia) percorreram o jogo inteiro. Esta versão corrige o que elas encontraram.

- **Chefe final mais justo:** a luta agora usa o mesmo relógio do resto do jogo, então em computadores lentos os ataques não ficam mais rápidos que o jogador. O cão do Invocador e as habilidades em área acertam o chefe pela borda do manto. A esquiva não atravessa mais o Eclipse Total, e o elixir pelo inventário respeita a mesma espera da tecla R. O chefe tem 15 000 de vida e o Eclipse Total chega mais cedo, para que todos o vejam. Os avisos no chão ficaram dourados, mais grossos e se fecham até o golpe, o que também ajuda quem tem daltonismo.
- **O chefe não acorda antes da hora:** morrer ou sair da prova não desperta mais o Esquecimento escondido. Antes da missão final ele não pode ser selecionado, não bloqueia viagens e o centro do altar fica livre para andar.
- **Guia na ordem da história:** a luz dourada e a seta seguem a campanha desde a primeira conversa com Mestre Yun, apontam espíritos, cristais e o colosso das ruínas, e depois de Sora levam de volta a Yun. O painel de missão mostra o próximo passo em vez de "jornada concluída", e os contadores do diário se atualizam sozinhos.
- **Clique para andar com rota:** o personagem contorna lagos, casas e árvores. Clicar num habitante leva até ele e abre a conversa.
- **Tela de toque e só mouse:** toque para andar, arraste para girar a câmera, pince para aproximar. A dica de interação e o minimapa são clicáveis. Em celular a interface fica mais leve.
- **Interface:** controles completos no menu de pausa (H). Os avisos não se repetem no rodapé, que agora mostra dicas. Em telas baixas a coluna lateral não invade a barra de ações. A barra do chefe não se sobrepõe ao nome da região. Maior contraste, foco visível, barras acessíveis por leitor de tela e respeito a "reduzir movimento". As teclas não vazam por baixo do prólogo nem dos campos de texto, e Shift + número não trava mais o ataque.
- **Mundo:** a ponte do lago do santuário vai de margem a margem. A muralha e a fonte da capital não deixam a câmera atravessar. O mapa (M) mostra o Altar do Eclipse e a Ponte de Cristal, que vira destino de viagem após a missão de Sora. O altar ganhou braseiros e fica menos escuro à noite. As tochas da ponte da capital voltaram.
- **Desempenho:** árvores e bambuzais desenhados em uma peça só, objetos pequenos sem sombra, materiais compartilhados que não são mais descartados por engano, rótulos mais leves e salvamento sem gravar a cada golpe. Nova opção **Gráficos: Alta / Média / Leve** no menu de pausa. O som para de processar quando desligado ou com a aba escondida.
- **Pequenas correções:** itens acima de 999 viram moedas em vez de sumir. A prova dos ecos muda o saque a cada vitória. Os versos dos ecos mantêm o ritual do Invocador. Personagens antigos não veem o prólogo de novo. Quem recarrega dentro do altar volta ao início da ponte. As vagas mostram missões e crônicas. Os backups trazem a data no nome. Vários textos foram corrigidos.

![Controles e ajustes no menu de pausa](revisao-1-5.png)

## Novidades da 1.4: o chefe final

A campanha agora termina numa luta única contra o **Esquecimento**, a sombra que os colossos seguravam sob as nuvens.

- **Como chegar:** depois de derrotar um colosso (missão de Sora), volte ao Mestre Yun. Ele entrega a missão final, **A sombra sob as nuvens**. Uma **Ponte de Cristal** ao norte das Terras do Eclipse leva ao **Altar do Eclipse**, uma arena flutuante com cinco pilares.
- **Fase 1:** o chefe ataca com garras (círculo dourado), chuva de sombras (vários círculos) e ondas que se espalham pela arena. Cada onda tem uma abertura: passe por ela ou use a esquiva (Q). Com 80% de vida, ele chama dois ecos esquecidos.
- **Fase 2, o escudo:** com 60% de vida, ele fica imune. Acenda os cinco pilares com E para quebrar o escudo. Os pilares dos ecos que você já ouviu na missão A Canção da Aurora acendem sozinhos, então a história ajuda na luta.
- **Fase 3, o eclipse:** com o escudo quebrado, ele fica atordoado e recebe 50% a mais de dano. Depois os ataques aceleram, e com 40% de vida vem o **Eclipse Total**: só o círculo de luz de um pilar aceso protege.
- **Regras da luta:** a barra do chefe no topo mostra a fase, a vida e o escudo, e a luta tem música própria. Sair da arena ou cair reinicia a luta, e dá para enfrentá-lo de novo depois de vencer.
- **Recompensa:** vencer libera a página "O Esquecimento" nas Crônicas. Ao entregar a missão a Yun, aparecem o epílogo e a conversa final.

![Altar do Eclipse](chefe-final.png)

## Novidades da 1.3: som e música

Todo o áudio é criado em tempo real pelo navegador (Web Audio), sem arquivos de som de terceiros.

- **Trilha por região:** santuário, Cidade de Jade, floresta, ruínas, deserto, geada e eclipse têm escala, andamento e instrumentos próprios (cítara dedilhada, flauta de bambu, sinos de templo, palheta e tambores). As melodias são geradas a partir de motivos curtos que se repetem com variações, então a música nunca fica igual. A troca entre regiões é suave.
- **Combate:** tambores taiko entram durante a luta e saem quando ela termina. À noite a música fica mais calma.
- **Ambiente:** vento, pássaros de dia e grilos à noite.
- **Efeitos:**
  - ataques próprios de cada classe;
  - impacto, derrota de inimigos, dano recebido e aviso de golpe inimigo;
  - cura, esquiva, elixir, invocação e subida de nível;
  - aceitar e entregar missões, moedas, baús, lanternas, páginas das Crônicas e a melodia dos ecos;
  - passos que mudam conforme o chão (pedra, neve ou grama).
- **Volume:** o som já começa ligado. O menu de pausa (H) tem controles separados para música e efeitos, e a escolha fica salva.

## Novidades da 1.2: a história do vale

A história completa está em [LORE.md](LORE.md). No jogo, ela aparece assim:

- **Prólogo curto** na primeira entrada de cada personagem.
- **Perguntas opcionais** (botões ❝) em todos os habitantes, com respostas de duas ou três frases. A ✦ marca uma pergunta que revela uma página nova, e **…** sobre a cabeça indica que o habitante ainda tem história para contar.
- **Falas que mudam** conforme a campanha avança.
- **Quatro novos habitantes na capital:** Vó Shan (contadora de histórias), Irmão Qing (monge do pagode), Capitã Feng (piloto celeste) e Mi (criança curiosa).
- **Os Cinco Ecos:** figuras de luz que cantam os versos da Canção da Aurora. Quatro ficam ao lado dos acampamentos do norte, e a última aparece no santuário depois das outras. Eles fazem parte da missão nova **A Canção da Aurora** (Irmão Qing).
- **Crônicas do vale** (tecla **C** ou pelo diário): 20 páginas, com dicas de onde achar as que faltam.

![Conversa com Vó Shan](historias.png)

## Novidades da 1.1

### Visual refeito

- **Personagens:** todos os humanos foram remodelados com rosto, olhos, sobrancelhas, cabelo, gola cruzada,
  faixa na cintura, vestes em camadas e mangas largas. O estilo é cel-shading com contorno.
- **Figurino por classe:** o Espadachim usa rabo de cavalo e faixa de jade; o Arcanista, chapéu estrelado
  e cabelo longo; o Guardião solar, elmo, ombreiras e peitoral; o Invocador, capuz e capa.
- **Habitantes distintos:** cada NPC tem silhueta própria (chapéu de palha, barba, coque, capuz, avental,
  tom de pele).
- **Raposa:** a companheira foi refeita, com patas e cauda animadas.
- **Inimigos:** espíritos com chifres e olhos brilhantes; lobos com crina e focinho; aranhas com oito patas
  articuladas; sentinelas encapuzadas com núcleo de cristal e anéis orbitando; golens de pedra com runas
  acesas e colossos cobertos de cristais. Todos têm animação de andar ou flutuar. Na fronteira, as
  criaturas ganham a cor do bioma em que vivem.
- **Invocações:** o cão sombrio, o espectro e o bruto abissal usam os mesmos modelos em versão sombria.
- **Fronteira:** cada bioma tem vegetação própria. O Bosque Esmeralda tem pinheiros em camadas; o Deserto
  de Âmbar, pilares de arenito e cactos; os Jardins da Geada, pinheiros nevados; as Terras do Eclipse,
  árvores retorcidas e cristais luminosos. O chão também ganhou textura.
- **Céu:** um mar de nuvens se move sob as ilhas flutuantes e escurece à noite.
- **Câmera:** a distância inicial ficou mais próxima para personagens novos. Saves antigos mantêm a câmera.

![Personagens e habitantes](personagens.png)
![Criaturas da fronteira](criaturas.png)
![Terras do Eclipse](fronteira-biomas.png)

### Cidade de Jade

Ao sul do santuário, atravesse o portão vermelho e siga pela **Ponte da Capital**. A cidade é uma ilha
murada e segura, sem inimigos.

- Portão com guardas, muralha com oito torres e o **Pagode da Aurora**, com cinco andares.
- Praça com fonte de jade, mercado com seis barracas, jardim com lago e cerejeiras.
- Dezenas de casas com telhados curvos, janelas acesas e lanternas penduradas sobre a avenida.
- Cidadãos caminham pelas ruas, param e desviam do jogador.
- Um barco voador fica atracado ao lado da muralha leste.
- À noite, as tochas da cidade se acendem junto com as do resto do mundo.
- **M** permite viajar direto para a cidade. O minimapa e o mapa completo mostram a capital.

| Habitante | Missão |
| --- | --- |
| Lian, governadora | **O festival das lanternas:** acenda as cinco lanternas do festival pelas ruas. |
| Kai, antiquário | **Relíquias do velho reino:** recupere as três relíquias douradas escondidas no santuário, na floresta e nas ruínas. Liberada após as lanternas. |
| Capitão Wei | **Patrulha das pontes:** derrote doze criaturas da fronteira. Liberada após as relíquias. Vitórias anteriores contam. |

As lanternas e relíquias encontradas ficam salvas por personagem. O farol dourado e a seta na borda da
tela apontam para o próximo objetivo.

![Cidade de Jade](cidade-de-jade.png)
![Cidade de Jade à noite](cidade-noite.png)

## Novidades da 1.0

- **Farol de objetivo:** uma coluna de luz dourada marca no cenário o próximo destino da missão acompanhada (ou o NPC que libera a próxima missão). Quando o destino está fora da tela, uma seta na borda mostra a direção e a distância.
- **Epílogo:** ao entregar *A última sombra* para Sora, a campanha Além das nuvens termina com uma tela de encerramento e um resumo da jornada (nível, regiões, baús e moedas). O mundo continua aberto depois disso.
- **Interface:** os avisos da parte de baixo da tela não se sobrepõem mais; a mensagem do momento, as ações rápidas (Q/R) e a barra de habilidades ficam empilhadas em uma coluna. O painel de câmera fica discreto até receber o mouse. Versão exibida atualizada para 1.0.
- Saves das versões 0.2 a 0.8 continuam compatíveis.

## Jogar

Abra `index.html` no Chrome ou Edge. Extraia o ZIP inteiro antes de abrir.
Não exige instalação, servidor ou conexão com a internet. Use teclado e mouse.
Se já estiver jogando, atualize a página para carregar a nova versão.

## Dia, noite e tochas

Um dia completo dura **12 minutos de jogo ativo**. Personagens novos ou antigos sem
horário registrado começam às 08:00. Cada vaga salva seu próprio horário, inclusive
nos backups. Menus, inventário, mapa e conversas pausam o relógio.

- Amanhecer: 05:00–07:00; dia: 07:00–17:00; anoitecer: 17:00–19:00;
  noite: 19:00–05:00. A luz e a agressividade mudam suavemente nas transições.
- Na noite plena, inimigos percebem alvos **50% mais longe**, movem-se **20% mais
  rápido** e recuperam o ataque **30% mais rápido**. O aviso de golpe permanece
  com 0,7 segundo para permitir esquiva. Os bônus também se aplicam aos chefes.
- O relógio abaixo do minimapa informa a fase. Avisos anunciam a chegada da noite
  e do amanhecer; o alvo mostra Fúria noturna durante o período escuro.
- Tochas em caminhos, pontes e acampamentos acendem gradualmente ao anoitecer,
  com chama animada e luz quente sobre o cenário. Iluminam, mas não afastam inimigos.
- Céu, neblina, luz ambiente, estrelas e lua acompanham o ciclo. A luz lunar
  mantém o terreno visível fora das tochas.
- São usadas até seis luzes de tocha próximas, sem sombras adicionais, para limitar
  o custo gráfico. A posição das tochas respeita as áreas transitáveis do mapa.

![Dia no santuário](ciclo-dia.png)
![Noite com tochas](ciclo-noite.png)

## Economia e comércio

Converse com **Tao** no santuário usando **E** e escolha **Abrir mercado e trocas**.
Ren, Noor, Hana e Sora também oferecem mercados nos quatro acampamentos da fronteira.
O mundo pausa durante a negociação.

- **Comprar / Vender:** quantidades, preços totais antes da compra, equipamentos regionais,
  materiais e elixires. Raridade e nível afetam o valor; uma unidade equipada fica protegida.
- **Rotas comerciais:** compre chá de jade no Santuário e venda na Geada; seda de âmbar
  em Âmbar para o Eclipse; minério lunar do Eclipse para o Santuário. Sem desconto,
  cada unidade custa 18 na origem e rende 30 no destino.
- **Encomendas:** entregue essências das trevas por moedas e reputação. A reputação
  compartilhada concede até 10% de desconto. Uma entrega por mercado a cada renovação.
- **Trocar personagens:** escolha outra vaga criada, ofereça e receba um tipo de item
  e moedas de cada lado, revise e confirme. Também permite presentes, sem taxa.
  A negociação salva as duas vagas juntas; se o salvamento falhar, ela é cancelada.
- **Extrato:** as últimas 30 negociações ficam salvas na coleção.

Estoque e encomendas são compartilhados entre as três vagas e renovados em intervalos
fixos de 30 minutos pelo relógio do dispositivo. Trocar de personagem ou recarregar
não repõe estoque dentro do mesmo intervalo. Vendas não reabastecem a loja.
As operações validam saldo, quantidade, limite de 60 espaços e 999 unidades por pilha.

Este é um jogo **solo e local**: as trocas são com NPCs ou entre os seus personagens
salvos neste navegador. Não há servidor, mercado online ou trade com outros jogadores.
Os backups da coleção incluem a economia; saves anteriores são preservados.

![Mercado das caravanas](mercado-caravanas.png)
![Troca entre personagens](troca-personagens.png)

## Inventário

Pressione **I** ou clique em Inventário. O mundo fica pausado durante a organização.

- Abas: todos, armas, armaduras, acessórios, consumíveis e materiais.
- Busca por nome, filtro de raridade, filtro “Posso usar” e ordenação.
- 60 espaços para tipos de item, com unidades empilhadas.
- Arma, armadura e acessório equipáveis. A comparação mostra a diferença para o item atual.
- Armas aumentam o ataque; armaduras reduzem o dano recebido; acessórios acrescentam poder espiritual aos ataques e às invocações.
- Armas respeitam classe e nível. Armaduras e acessórios podem ser usados por todas as classes, respeitando o nível.
- Elixir de vida recupera 60 PV; elixir espiritual recupera 65 de energia. Recursos cheios não gastam o elixir.
- Inimigos concedem itens e moedas. A qualidade e o nível dos equipamentos acompanham a região.
- Se não houver espaço para um novo tipo de item, ele é convertido em moedas, com aviso.
- Descartar exige confirmação. Um item equipado precisa ser desequipado primeiro.

Personagens antigos recebem equipamento básico e elixires uma única vez, sem perder o progresso.
Tao e os comerciantes dos acampamentos negociam elixires, materiais e equipamentos. Bo usa moedas e essências para reforçar sua arma equipada, respeitando seu nível.

![Inventário com filtros e equipamentos](inventario.png)

## Mundo e progressão

O santuário, a floresta de bambu e as ruínas continuam presentes, e a Cidade de Jade fica ao sul do santuário.
Ao norte, **12 áreas procedurais** formam uma fronteira de quatro faixas conectadas
por pontes, totalizando **15 regiões** (16 com a capital) e aproximadamente 200 × 370 unidades de extensão.

- Bosque Esmeralda, Deserto de Âmbar, Jardins da Geada e Terras do Eclipse.
- Cada personagem tem uma semente própria; a mesma jornada mantém seu mapa ao recarregar.
- Biomas, raios das ilhas, vegetação e posições dos inimigos são gerados a partir dessa semente.
- 108 criaturas adicionais; até 126 inimigos no mundo, contando a jornada original e seus chefes.
- O perigo cresce com a distância ao norte: novas áreas de nível 4 a 11, com inimigos chegando ao nível 12 e elites na última faixa.
- Vida, dano, experiência e qualidade dos itens aumentam nas áreas mais distantes.
- Criaturas da fronteira retornam após 180 segundos de jogo ativo, quando você está a mais de 15 unidades do ponto de nascimento. O tempo restante também é salvo.
- Inimigos das missões originais permanecem purificados para preservar o progresso.
- As rotas principais ficam livres de vegetação. Cliques não calculam desvios; use WASD ao redor de obstáculos.
- **M** abre o mapa completo e os níveis recomendados. O minimapa acompanha a posição do jogador.

O mundo é grande e procedural, mas finito. Regiões descobertas ficam registradas separadamente por personagem.

![Mapa das quinze regiões](mapa-procedural.png)

## Classes

- **Espadachim:** combo de espada, dança de lâminas e cura de jade.
- **Arcanista:** projéteis astrais, explosão em área e cura lunar.
- **Guardião solar:** lança, impacto de fogo e escudo temporário.
- **Invocador:** dardo sombrio, pacto com criaturas e ritual das almas.

### Invocador

Crie um personagem em uma vaga vazia e escolha Invocador.

| Tecla | Habilidade |
| --- | --- |
| 1 / Espaço | Dardo sombrio: projétil a distância |
| 2 | Pacto das trevas: invoca cão sombrio, espectro e bruto abissal por 60 segundos |
| 3 | Ritual das almas: cura 30 PV do jogador, restaura os aliados e aumenta o dano deles em 60% por 8 segundos |

As criaturas seguem o personagem e priorizam o alvo selecionado. Sem alvo, defendem
seu mestre de inimigos próximos. O cão combate de perto; o espectro ataca a distância;
o bruto tem mais vida e atrai a atenção dos inimigos. Eles recebem dano, podem morrer
e mostram vida e duração no painel. Um novo pacto substitui o grupo anterior, com
limite de três aliados. O estado das invocações também fica salvo.

![Invocador e seus aliados](invocacoes.png)

## Novidades de jogabilidade

- **Q: esquiva**, com deslocamento curto, 0,38 segundo de invulnerabilidade e 3 segundos de recarga. Respeita os limites e obstáculos do mapa.
- **R: elixir rápido**, usando uma unidade da mochila, com 6 segundos de recarga. Vida cheia não gasta elixir.
- **Segure 1 ou Espaço** para atacar continuamente um inimigo ao alcance.
- Fora de combate e longe dos inimigos, recupere 3 PV por segundo após 6 segundos sem combate.
- **M: viagem entre acampamentos descobertos**, disponível fora de combate e de provas.
- O objetivo acompanhado mostra direção ou distância. Escolha outra missão para acompanhar no diário J.
- **12 baús**, um por região procedural, oferecem moedas, essências e suprimentos. Alguns também contêm equipamentos raros. Cada baú abre uma vez por personagem.

## Campanha Além das nuvens

Sete novos habitantes se juntam aos três anteriores. A campanha acrescenta cinco missões conectadas; com as três missões da Cidade de Jade, o jogo tem doze missões.

| Habitante | Local / atividade |
| --- | --- |
| Aya, cartógrafa | No santuário, perto do início. Pede a descoberta do primeiro acampamento e recompensa com arma rara. |
| Ren, batedor | Acampamento central da primeira faixa. Missão de combate na fronteira. |
| Noor, guardiã | Acampamento central da segunda faixa. Pede a ativação de três faróis, um em cada ilha dessa faixa. |
| Hana, mestra | Acampamento central da terceira faixa. Organiza a prova dos cinco ecos. |
| Sora, vigia | Acampamento central da última faixa. Pede a derrota de um dos três colossos da fronteira; recompensa com arma épica. |
| Tao, mercador | Santuário. Mercado de equipamentos, elixires e mercadorias; encomendas e trocas entre vagas. |
| Bo, mestre da forja | Santuário. Reforça a arma equipada usando moedas e essências, com custo e melhoria mostrados antes da ação. |

Aceite e entregue cada missão ao respectivo NPC com E. As missões seguintes são liberadas pela entrega da anterior. Vitórias anteriores na fronteira também contam. Recompensas de missão só são concedidas uma vez; baús, faróis e contadores são salvos. A entrega de equipamento exige espaço na mochila.

### Prova dos cinco ecos

Hana libera a prova após a missão dos faróis. Há três ondas: duas feras, dois espíritos e um guardião. Durante a prova, os inimigos comuns da ilha ficam suspensos para manter o desafio concentrado na arena. Você pode pausar normalmente. Sair da arena, morrer ou recarregar reinicia a tentativa; os itens e a missão são preservados. A vitória fica salva. A primeira vitória concede um bônus, e a prova pode ser repetida para obter o loot normal dos inimigos.

![Campanha com novos habitantes](nova-campanha.png)
![Forja de equipamentos](forja-e-servicos.png)
![Prova dos ecos](prova-dos-ecos.png)

## Missões e habitantes originais

Mestre Yun aguarda no santuário; Lin está junto à ponte da floresta; Mei, na entrada
das ruínas. Aproxime-se e pressione **E** para conversar, aceitar ou entregar missões.
As quatro missões originais continuam disponíveis, com recompensas únicas.
A missão de Mei permite coletar três memórias de cristal e libera o desafio do Colosso.
Feitos anteriores contam para as missões de combate. **J** abre o diário e permite
retornar ao santuário.

## Controles

| Controle | Ação |
| --- | --- |
| WASD / setas | Mover em relação à câmera |
| Shift + movimento | Correr |
| Clique no chão | Caminhar até o ponto |
| Clique em inimigo | Selecionar, aproximar e atacar |
| TAB | Alternar alvo próximo |
| 1 / Espaço, 2, 3 | Habilidades da classe |
| Q / R | Esquiva / elixir rápido |
| I | Inventário |
| M | Mapa completo |
| E | Conversar / coletar memória próxima |
| J | Diário de missões |
| C | Crônicas do vale |
| V / roda | Alternar câmera / ajustar distância |
| Botão direito + arrastar | Girar câmera |
| H / Esc | Pausar; Esc fecha a janela atual |

O alvo mantém a barra de vida no painel e sobre o modelo. Saia dos círculos de aviso
para evitar ataques inimigos. A experiência excedente é mantida ao subir de nível.

## Personagens e salvamento

Três vagas independentes guardam nome, classe, evolução, posição, câmera, missões,
inventário, equipamentos, inimigos, mapa, descobertas e invocações. O jogo salva
automaticamente a cada três segundos e nas mudanças importantes.

O menu de pausa oferece Salvar agora e Salvar e trocar personagem. Baixar backup
exporta as três vagas; Restaurar backup valida o arquivo e pede confirmação antes de
substituí-las. A migração preserva os personagens das versões 0.2 a 0.7.

O armazenamento é local ao navegador, sem conta online ou sincronização em nuvem.
Trocar de navegador, endereço ou computador, limpar os dados ou usar modo privado
pode afetar os saves. Use backup para transportar sua jornada.

## Verificação

Testes de regras: `node systems.test.cjs` e `node campaign.test.cjs` (Node.js, sem dependências).
Verificam geração reproduzível, biomas, posições válidas, rotas, dificuldade,
validação de itens, restrições de equipamentos e compatibilidade dos saves.

Também verificados no Chrome: três vagas, migração, exportação/restauração, seleção
de alvo, inventário e filtros, descarte, consumíveis, bônus efetivos em combate,
Invocador e combate dos aliados, pausa e retomada das invocações, mapa, travessia
até a última faixa, reaparecimento de inimigos e posições distantes após recarregar.
Interface conferida em 1440 × 900 e 1280 × 720.

A versão 0.6 também foi verificada com aceites e entregas da campanha, três faróis, recompensa final, baú sem duplicação, compras/vendas, reforço de arma, esquiva na borda, ataque contínuo, contagem de vitórias e combate real nas três ondas da arena.

## Estrutura e limites

- `index.html` / `style.css`: interface e apresentação.
- `models.js`: modelos procedurais de personagens, criaturas e cenário (cel-shading, contorno e peças mescladas).
- `game.js`: cena, combate, interface, missões, Cidade de Jade e companheiros.
- `systems.js`: catálogo de itens e geração determinística do mundo.
- `storage.js`: validação, três personagens e cópia de recuperação.
- `campaign.js` / `campaign.test.cjs`: campanha, validação e regras da forja.
- `lore.js` / `lore.test.cjs`: história, páginas das Crônicas, perguntas, falas e ecos.
- `audio.js` / `audio.test.cjs`: música por região, ambiente e efeitos sonoros (Web Audio).
- `systems.test.cjs`: testes das regras e da compatibilidade.
- `vendor/`: Three.js 0.160.0 e licença MIT para funcionamento offline.

Ainda é um protótipo solo, sem multiplayer ou fabricação de itens do zero. Arte procedural
original; nenhum arquivo, personagem ou código de Zu Online foi utilizado.

## Verificação das regras

Com Node.js: `node systems.test.cjs`, `node campaign.test.cjs`, `node economy.test.cjs`, `node lore.test.cjs` e `node audio.test.cjs`.
Os testes da economia cobrem limites, conservação de recursos, estoque compartilhado,
recompensas únicas por renovação e cancelamento quando o armazenamento falha.

Dia/noite: `node daylight.test.cjs` verifica as transições contínuas, a virada do dia,
a pausa, os modificadores de agressividade e a compatibilidade dos horários salvos.
