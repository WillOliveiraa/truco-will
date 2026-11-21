import { describe, expect, test } from '@jest/globals';
import { Card } from '@/index';

describe('Carta (Card)', () => {
	test('considera iguais duas cartas com o mesmo valor e naipe', () => {
		expect(new Card('7', 'hearts').equals(new Card('7', 'hearts'))).toBe(true);
	});

	test('distingue cartas com naipes diferentes', () => {
		expect(new Card('7', 'hearts').equals(new Card('7', 'spades'))).toBe(false);
	});

	test('distingue cartas com valores diferentes', () => {
		expect(new Card('7', 'hearts').equals(new Card('6', 'hearts'))).toBe(false);
	});
});
