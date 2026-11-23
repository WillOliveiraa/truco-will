import { type TSuit } from '@/index';
import Errors from '@/shared/constants/errors';
import { PaulistaCardRanking } from '@/shared/paulista-card-ranking';
import CardBuilder from '@/test/data/card-builder';
import { describe, expect, test } from '@jest/globals';

describe('Raking de Cartas Paulista', () => {
	const sevenHearts = CardBuilder.create('7', 'hearts').now();
	const turnCard = sevenHearts;
	const qHearts = CardBuilder.create('Q', 'hearts').now();

	test('Rejeita a criação do ranking paulista sem a carta da vira', () => {
		expect(() => Reflect.construct(PaulistaCardRanking, [])).toThrow(Errors.REQUIRED_TURN_CARD);
	});

	test('Dado um determinado vira, verificar se uma carta é uma manilha', () => {
		const ranking = new PaulistaCardRanking(turnCard);
		const isManilha = ranking.checkIsManilha(qHearts);
		expect(isManilha).toBe(true);
		expect(ranking.manilhaRank).toMatchObject({ rank: 'Q', suit: 'hearts' });
		expect(ranking.turnCardRank).toEqual('7');
		expect(ranking.turnCardSuit).toEqual('hearts');
	});

	test('Dado um determinado vira, verificar se uma carta não é uma manilha', () => {
		const jHearts = CardBuilder.create('J', 'hearts').now();
		const ranking = new PaulistaCardRanking(turnCard);
		const isManilha = ranking.checkIsManilha(jHearts);
		expect(isManilha).toBe(false);
		expect(ranking.manilhaRank).toMatchObject({ rank: 'Q', suit: 'hearts' });
		expect(ranking.turnCardRank).toEqual('7');
		expect(ranking.turnCardSuit).toEqual('hearts');
	});

	test('Dado duas cartas normais, verificar qual é a maior', () => {
		const ranking = new PaulistaCardRanking(turnCard);
		const sixHearts = CardBuilder.create('6', 'hearts').now();
		const largerCard = ranking.checkWhichOneIsLarger(sevenHearts, sixHearts);
		const largerCard2 = ranking.checkWhichOneIsLarger(sixHearts, sevenHearts);
		expect(largerCard?.equals(sevenHearts)).toBe(true);
		expect(largerCard2?.equals(sevenHearts)).toBe(true);
	});

	test('Dado duas cartas normais do mesmo valor, terá empate mesmo com naipes diferentes', () => {
		const ranking = new PaulistaCardRanking(sevenHearts);
		const sevenOfClubs = CardBuilder.create('7', 'clubs').now();

		expect(ranking.checkWhichOneIsLarger(sevenOfClubs, sevenHearts)).toBeNull();
		expect(ranking.checkWhichOneIsLarger(sevenHearts, sevenOfClubs)).toBeNull();
	});

	test('Dado duas cartas, uma manilha e outra não, verificar qual é a maior', () => {
		const ranking = new PaulistaCardRanking(turnCard);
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
			const maisForte = CardBuilder.create('Q', naipeMaisForte).now();
			const maisFraca = CardBuilder.create('Q', naipeMaisFraco).now();

			expect(ranking.checkWhichOneIsLarger(maisForte, maisFraca)).toEqual(maisForte);
			expect(ranking.checkWhichOneIsLarger(maisFraca, maisForte)).toEqual(maisForte);
		}
	});
});
