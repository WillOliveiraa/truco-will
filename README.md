# Truco Will

Projeto de estudo de **Domain-Driven Design (DDD), Clean Architecture e testes orientados a comportamento**, usando as regras do Truco Paulista como domínio. O módulo `@truco-will/truco` implementa as regras em TypeScript e pode ser executado e testado diretamente, sem depender de interface, API ou banco de dados.

## Modelagem do domínio

A linguagem do jogo orienta o modelo. Uma **jogada** associa um jogador a uma carta. Uma **rodada** reúne as jogadas e apura a equipe vencedora ou o empate. Uma **mão** usa o resultado das rodadas para decidir quem venceu e quanto vale a vitória. A **partida** registra as mãos finalizadas e acumula os pontos.

| Conceito | Responsabilidade |
| --- | --- |
| [`Match`](modules/truco/src/match/match.ts) | Registra mãos, soma os pontos à equipe vencedora e encerra a partida quando uma equipe atinge pelo menos 12 pontos. |
| [`Hand`](modules/truco/src/hand/hand.ts) | Controla as cartas disponíveis e a vez de jogar em mãos iniciadas com cartas. Apura o resultado da mão e conduz o pedido, o aceite, a recusa e os aumentos do truco. |
| [`Round`](modules/truco/src/round/round.ts) | Registra as jogadas de jogadores inscritos e determina a equipe vencedora ou o empate. Aceita equipes de um, dois ou três jogadores por lado. |
| [`Deck`](modules/truco/src/deck/deck.ts) | Cria e embaralha o baralho paulista de 40 cartas, distribui três cartas por jogador e separa a vira. |

- **Entidades e objetos de valor.** `Match`, `Hand` e `Round` têm identidade própria. `Id` e `Nickname` encapsulam validação e regras de seus valores. As regras de jogo são acionadas por operações como `playCard`, `registerRound`, `requestTruco` e `registerScore`.
- **Transições de estado.** Uma jogada ou pontuação aceita retorna uma nova versão da entidade, com o mesmo ID. Isso permite testar o estado anterior e o resultado de cada operação. A mão só consome uma carta depois que a rodada aceita a jogada.
- **Estratégia de comparação.** `Round` recebe o contrato [`CardRanking`](modules/truco/src/shared/card-ranking.ts). [`PaulistaCardRanking`](modules/truco/src/shared/paulista-card-ranking.ts) usa a vira para determinar as manilhas. Uma futura estratégia para o Truco Mineiro pode reutilizar o fluxo de comparação da rodada.
- **Valor da mão e placar.** A mão começa valendo um ponto. Um pedido pendente propõe o valor seguinte na sequência de 3, 6, 9 e 12. Se a adversária corre, quem pediu vence pelo valor já aceito. A partida usa o valor final da mão para atualizar o placar.

Para iniciar uma mão, informe os IDs dos jogadores na ordem em que jogam. O baralho distribui uma carta por vez, em três passagens. A carta seguinte é a vira, usada para criar o ranking da mão.

```ts
const deal = Deck.createPaulista().shuffle().dealCards(playerIdsInTurnOrder);
const ranking = new PaulistaCardRanking(deal.turnCard);
const hand = Hand.initializeWithCards(teamA, teamB, ranking, deal.players);
```

## Executar localmente

O projeto usa **npm Workspaces**, **Turborepo**, **TypeScript** e **Jest**. O workspace declara npm 11.20.0.

```bash
npm ci
npm test
npm run build
```

`npm test` executa os testes e imprime a tabela de cobertura no terminal. Os cenários estão em [`modules/truco/test`](modules/truco/test), com descrições em português do Brasil. Os [builders de teste](modules/truco/test/data) montam jogadores, equipes, rodadas, mãos e partidas para que cada cenário destaque a regra que está verificando.

## Cobertura de testes

O relatório abaixo registra **92 testes em 15 suítes**, com **100% de cobertura** em instruções, ramificações, funções e linhas.

![Relatório do Jest com 92 testes aprovados e 100% de cobertura nas quatro métricas](docs/test-coverage.png)
