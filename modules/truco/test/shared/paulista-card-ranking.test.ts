import { Card, type TSuit } from '@/index';
import { PaulistaCardRanking } from '@/shared/paulista-card-ranking';
import { describe, expect, test } from '@jest/globals';

describe('Raking de Cartas Paulista', () => {
	const turnCard = new Card('7', 'hearts');

	test('Dado um determinado vira, verificar se uma carta é uma manilha', () => {
		const ranking = new PaulistaCardRanking(turnCard);
		const isManilha = ranking.checkIsManilha(new Card('Q', 'hearts'));
		expect(isManilha).toBe(true);
		expect(ranking.manilhaRank).toEqual(new Card('Q', 'hearts'));
		expect(ranking.turnCardRank).toEqual('7');
		expect(ranking.turnCardSuit).toEqual('hearts');
	});

	test('Dado um determinado vira, verificar se uma carta não é uma manilha', () => {
		const ranking = new PaulistaCardRanking(turnCard);
		const isManilha = ranking.checkIsManilha(new Card('J', 'hearts'));
		expect(isManilha).toBe(false);
		expect(ranking.manilhaRank).toEqual(new Card('Q', 'hearts'));
		expect(ranking.turnCardRank).toEqual('7');
		expect(ranking.turnCardSuit).toEqual('hearts');
	});

	test('Dado duas cartas normais, verificar qual é a maior', () => {
		const ranking = new PaulistaCardRanking(turnCard);
		const sevenHearts = new Card('7', 'hearts');
		const sixHearts = new Card('6', 'hearts');
		const largerCard = ranking.checkWhichOneIsLarger(sevenHearts, sixHearts);
		const largerCard2 = ranking.checkWhichOneIsLarger(sixHearts, sevenHearts);
		expect(largerCard?.equals(sevenHearts)).toBe(true);
		expect(largerCard2?.equals(sevenHearts)).toBe(true);
	});

	test('Dado duas cartas normais do mesmo valor, terá empate mesmo com naipes diferentes', () => {
		const ranking = new PaulistaCardRanking(new Card('7', 'hearts'));
		const sevenOfClubs = new Card('7', 'clubs');
		const sevenOfHearts = new Card('7', 'hearts');

		expect(ranking.checkWhichOneIsLarger(sevenOfClubs, sevenOfHearts)).toBeNull();
		expect(ranking.checkWhichOneIsLarger(sevenOfHearts, sevenOfClubs)).toBeNull();
	});

	test('Dado duas cartas, uma manilha e outra não, verificar qual é a maior', () => {
		const ranking = new PaulistaCardRanking(turnCard);
		const sevenHearts = new Card('7', 'hearts');
		const qHearts = new Card('Q', 'hearts');
		const largerCard = ranking.checkWhichOneIsLarger(sevenHearts, qHearts);
		const largerCard2 = ranking.checkWhichOneIsLarger(qHearts, sevenHearts);
		expect(largerCard?.equals(qHearts)).toBe(true);
		expect(largerCard2?.equals(qHearts)).toBe(true);
	});

	test('Identifica a manilha mais forte em todos os pares de naipes distintos, nas duas ordens', () => {
		const ranking = new PaulistaCardRanking(turnCard);
		const paresPorForca: ReadonlyArray<readonly [maisForte: TSuit, maisFraco: TSuit]> = [
			['clubs', 'hearts'],
			['clubs', 'spades'],
			['clubs', 'diamonds'],
			['hearts', 'spades'],
			['hearts', 'diamonds'],
			['spades', 'diamonds'],
		];

		for (const [naipeMaisForte, naipeMaisFraco] of paresPorForca) {
			const maisForte = new Card('Q', naipeMaisForte);
			const maisFraca = new Card('Q', naipeMaisFraco);

			expect(ranking.checkWhichOneIsLarger(maisForte, maisFraca)).toEqual(maisForte);
			expect(ranking.checkWhichOneIsLarger(maisFraca, maisForte)).toEqual(maisForte);
		}
	});
});
