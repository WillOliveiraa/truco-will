import { Card } from '@/index';
import { describe, expect, test } from '@jest/globals';

describe('Carta (Card)', () => {
	test('Considera iguais duas cartas com o mesmo valor e naipe', () => {
		expect(new Card('7', 'hearts').equals(new Card('7', 'hearts'))).toBe(true);
	});

	test('Distingue cartas com naipes diferentes', () => {
		expect(new Card('7', 'hearts').equals(new Card('7', 'spades'))).toBe(false);
	});

	test('Distingue cartas com valores diferentes', () => {
		expect(new Card('7', 'hearts').notEquals(new Card('6', 'hearts'))).toBe(true);
	});

	// test('Dada uma vira três de ouros, quando comparo quatro de paus com três de copas, então quatro de paus vence.', () => {
	// 	expect(new Card('4', 'clubs').equals(new Card('3', 'hearts'))).toBe(false);
	// });
});
