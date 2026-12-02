import { Hand } from '@/hand';
import Errors from '@/shared/constants/errors';
import { PaulistaCardRanking } from '@/shared/paulista-card-ranking';
import DeckBuilder from '@/test/data/deck-builder';
import PlayerBuilder from '@/test/data/player-builder';
import TeamBuilder from '@/test/data/team-builder';
import { describe, expect, test } from '@jest/globals';

describe('Baralho (Deck)', () => {
	test('Cria um baralho paulista com uma carta de cada valor por naipe', () => {
		const deck = DeckBuilder.create().now();
		const expectedRanks = ['2', '3', '4', '5', '6', '7', 'A', 'J', 'K', 'Q'];

		expect(deck.cards).toHaveLength(40);
		for (const suit of ['clubs', 'hearts', 'spades', 'diamonds']) {
			const ranks = deck.cards.filter((card) => card.suit === suit).map((card) => card.rank);
			expect(ranks.sort()).toEqual(expectedRanks);
		}
		expect(new Set(deck.cards.map((card) => card.id.value)).size).toBe(40);
		expect(Object.isFrozen(deck.cards)).toBe(true);
	});

	test('Embaralha uma cópia do baralho com uma fonte de sorteio previsível', () => {
		const deck = DeckBuilder.create().now();
		const originalCards = [...deck.cards];
		const shuffledDeck = deck.shuffle(() => 0);

		expect(shuffledDeck.cards).toEqual([...originalCards.slice(1), originalCards[0]]);
		expect(deck.cards).toEqual(originalCards);
		expect(Object.isFrozen(shuffledDeck.cards)).toBe(true);
	});

	test('Mantém todas as cartas no embaralhamento padrão', () => {
		const deck = DeckBuilder.create().now();
		const shuffledDeck = deck.shuffle();

		expect(shuffledDeck.cards).toHaveLength(40);
		expect(new Set(shuffledDeck.cards)).toEqual(new Set(deck.cards));
	});

	test('Rejeita um sorteio fora do intervalo de zero a um exclusivo', () => {
		expect(() => DeckBuilder.create().now().shuffle(() => 1)).toThrow(Errors.INVALID_SHUFFLE_SAMPLE);
	});

	test.each([2, 4, 6])('Distribui três cartas por jogador e separa a vira para %i participantes', (playerCount) => {
		const deck = DeckBuilder.create().withShuffle(() => 0).now();
		const playerIds = Array.from({ length: playerCount }, (_, index) => `jogador-${index + 1}`);
		const deal = deck.dealCards(playerIds);
		const turnCardIndex = playerCount * 3;

		expect(deal.players.map(({ playerId }) => playerId)).toEqual(playerIds);
		for (const [index, player] of deal.players.entries()) {
			expect(player.cards).toEqual([
				deck.cards[index],
				deck.cards[index + playerCount],
				deck.cards[index + playerCount * 2],
			]);
		}
		expect(deal.turnCard).toBe(deck.cards[turnCardIndex]);
		expect(deal.remainingCards).toEqual(deck.cards.slice(turnCardIndex + 1));
		const allCards = [...deal.players.flatMap(({ cards }) => cards), deal.turnCard, ...deal.remainingCards];
		expect(new Set(allCards)).toEqual(new Set(deck.cards));
	});

	test('Rejeita uma distribuição com quantidade inválida de jogadores ou IDs repetidos', () => {
		const deck = DeckBuilder.create().now();

		expect(() => deck.dealCards(['ana', 'bruno', 'carla'])).toThrow(Errors.INVALID_HAND_DEAL);
		expect(() => deck.dealCards(['ana', 'ana'])).toThrow(Errors.INVALID_HAND_DEAL);
	});

	test('Inicia a mão paulista com as cartas distribuídas e a vira do baralho', () => {
		const ana = PlayerBuilder.create(undefined, 'Ana').now();
		const bruno = PlayerBuilder.create(undefined, 'Bruno').now();
		const teamA = TeamBuilder.create(ana).now();
		const teamB = TeamBuilder.create(bruno).now();
		const deck = DeckBuilder.create().withShuffle(() => 0).now();
		const deal = deck.dealCards([bruno.id.value, ana.id.value]);
		const ranking = new PaulistaCardRanking(deal.turnCard);
		const hand = Hand.initializeWithCards(teamA, teamB, ranking, deal.players);

		expect(hand.nextPlayerId).toBe(bruno.id.value);
		expect(hand.availableCardsFor(bruno.id.value)).toEqual(deal.players[0].cards);
		expect(hand.availableCardsFor(ana.id.value)).toEqual(deal.players[1].cards);
		expect(ranking.turnCard).toBe(deal.turnCard);
	});
});
