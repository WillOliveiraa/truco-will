import { Card } from '@/index';
import { Move } from '@/move';
import { Player } from '@/player';
import { Round, ROUND_STATUS } from '@/round';
import { Id } from '@/shared/vo';
import { describe, expect, test } from '@jest/globals';

describe('Rodadas', () => {
	const anaId = Id.new;

	test('Deve iniciar uma rodada', () => {
		const round = Round.initialize();
		expect(round.status).toBe(ROUND_STATUS.IN_PROGRESS);
	});

	test('Dado que um jogador A jogou uma carta, a rodada deve registrar essa carta', () => {
		const round = Round.initialize();
		const player1 = new Player({ id: anaId.value, name: 'Ana' });
		const sevenHearts = new Card('7', 'hearts');
		const move1 = new Move(player1, sevenHearts);
		round.playCard(move1);
		expect(round.status).toBe(ROUND_STATUS.IN_PROGRESS);
		expect(round.moves[0]).toBe(move1);
	});

	test('Dado que um jogador A tentar jogar mais de uma carta na mesma rodada', () => {
		const round = Round.initialize();
		const player1 = new Player({ id: anaId.value, name: 'Ana' });
		const sevenHearts = new Card('7', 'hearts');
		const move1 = new Move(player1, sevenHearts);
		const move2 = new Move(player1, sevenHearts);
		round.playCard(move1);
		round.playCard(move2);
		expect(round.moves).toHaveLength(1);
	});
});
