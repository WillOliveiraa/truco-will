import { Player } from '@/player';
import { Round, ROUND_STATUS } from '@/round';
import { Id } from '@/shared/vo';
import CardBuilder from '@/test/data/card-builder';
import { describe, expect, test } from '@jest/globals';
import MoveBuilder from '../data/move-builder';
import PlayerBuilder from '../data/player-builder';

describe('Rodadas', () => {
	const anaId = Id.new;
	const anaPlayer = PlayerBuilder.create().withId(anaId.value).withNickname('Ana').now();
	const sevenHearts = CardBuilder.create('7', 'hearts').now();
	const move = MoveBuilder.create(anaPlayer, sevenHearts).now();

	test('Deve iniciar uma rodada', () => {
		const round = Round.initialize();
		expect(round.status).toBe(ROUND_STATUS.IN_PROGRESS);
	});

	test('Dado que um jogador A jogou uma carta, a rodada deve registrar essa carta', () => {
		const round = Round.initialize();
		round.playCard(move);
		expect(round.status).toBe(ROUND_STATUS.IN_PROGRESS);
		expect(round.moves[0]).toBe(move);
	});

	test('Dado que um jogador A tentar jogar mais de uma carta na mesma rodada', () => {
		const round = Round.initialize();
		const player2 = new Player({ id: anaId.value, nickname: 'Ana' });
		const move2 = MoveBuilder.create(player2, sevenHearts).now();

		round.playCard(move);
		round.playCard(move2);
		expect(round.moves).toHaveLength(1);
		expect(round.moves[0].player.id.value).toBe(anaPlayer.id.value);
		expect(round.moves[0].player.id.value).toBe(player2.id.value);
	});

	test('A rodada continua em progresso após 3 jogadas de jogadores diferentes', () => {
		const player1 = new Player({ id: anaId.value, nickname: 'Ana' });
		const player2 = new Player({ nickname: 'João' });
		const player3 = new Player({ nickname: 'Will' });
	});
});
