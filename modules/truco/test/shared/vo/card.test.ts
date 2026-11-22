import CardBuilder from '@/shared/data/card-builder';
import { describe, expect, jest, test } from '@jest/globals';

describe('Carta (Card)', () => {
	const sevenHearts = CardBuilder.create('7', 'hearts').now();

	test('Considera iguais duas cartas com o mesmo valor e naipe', () => {
		const anotherSevenHearts = CardBuilder.create('7', 'hearts').now();
		expect(sevenHearts.equals(anotherSevenHearts)).toBe(true);
	});

	test('Distingue cartas com naipes diferentes', () => {
		const sevenSpades = CardBuilder.create('7', 'spades').now();
		expect(sevenHearts.equals(sevenSpades)).toBe(false);
	});

	test('Distingue cartas com valores diferentes', () => {
		const sixHearts = CardBuilder.create('6', 'hearts').now();
		expect(sevenHearts.notEquals(sixHearts)).toBe(true);
	});

	test('Considera duas cartas aleatórias com valores e naipes diferentes', () => {
		const random = jest.spyOn(Math, 'random');

		try {
			random.mockReturnValue(0);
			const firstCard = CardBuilder.create().now();

			random.mockReturnValue(0.99);
			const secondCard = CardBuilder.create().now();

			expect(firstCard).toMatchObject({ rank: '4', suit: 'clubs' });
			expect(secondCard).toMatchObject({ rank: '3', suit: 'diamonds' });
			expect(firstCard.equals(secondCard)).toBe(false);
			expect(firstCard.notEquals(secondCard)).toBe(true);
		} finally {
			random.mockRestore();
		}
	});
});
