import { Deck } from '@/deck';
import { describe, expect, test } from '@jest/globals';

describe('Baralho (Deck)', () => {
	test('Cria um baralho paulista com uma carta de cada valor por naipe', () => {
		const deck = Deck.createPaulista();
		const expectedRanks = ['2', '3', '4', '5', '6', '7', 'A', 'J', 'K', 'Q'];

		expect(deck.cards).toHaveLength(40);
		for (const suit of ['clubs', 'hearts', 'spades', 'diamonds']) {
			const ranks = deck.cards.filter((card) => card.suit === suit).map((card) => card.rank);
			expect(ranks.sort()).toEqual(expectedRanks);
		}
		expect(new Set(deck.cards.map((card) => card.id.value)).size).toBe(40);
		expect(Object.isFrozen(deck.cards)).toBe(true);
	});
});
