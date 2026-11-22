import { Round, ROUND_STATUS } from '@/round';
import { Id } from '@/shared/vo';
import CardBuilder from '@/test/data/card-builder';
import MoveBuilder from '@/test/data/move-builder';
import PlayerBuilder from '@/test/data/player-builder';
import { describe, expect, test } from '@jest/globals';

describe('Rodadas', () => {
	const anaId = Id.new;
	const anaPlayer = PlayerBuilder.create().withId(anaId.value).withNickname('Ana').now();
	const sevenHearts = CardBuilder.create('7', 'hearts').now();
	const move = MoveBuilder.create(anaPlayer, sevenHearts).now();

	test('Deve iniciar uma rodada', () => {
		const round = Round.initialize();
		expect(round.status).toBe(ROUND_STATUS.IN_PROGRESS);
		expect(round.isProgressStatus).toBe(true);
	});

	test('Dado que um jogador A jogou uma carta, a rodada deve registrar essa carta', () => {
		const round = Round.initialize();
		const updatedRound = round.playCard(move);
		expect(updatedRound.isProgressStatus).toBe(true);
		expect(updatedRound.moves[0].props).toEqual(move.props);
		expect(round.moves).toHaveLength(0);
	});

	test('Dado que um jogador A tentar jogar mais de uma carta na mesma rodada', () => {
		const round = Round.initialize();
		const player2 = PlayerBuilder.create().withId(anaId.value).withNickname('Ana').now();
		const move2 = MoveBuilder.create(player2, sevenHearts).now();

		const updatedRound = round.playCard(move);
		expect(updatedRound.playCard(move2)).toBe(updatedRound);
		expect(updatedRound.moves.map((registeredMove) => registeredMove.id.value)).toEqual([move.id.value]);
	});

	test('A rodada continua em progresso após 3 jogadas de jogadores diferentes', () => {
		const player1 = PlayerBuilder.create().now();
		const player2 = PlayerBuilder.create().now();
		const aHearts = CardBuilder.create('A', 'hearts').now();
		const player3 = PlayerBuilder.create().now();
		const twoHearts = CardBuilder.create('2', 'hearts').now();
		let round = Round.initialize();
		const move1 = MoveBuilder.create(player1, sevenHearts).now();
		round = round.playCard(move1);
		const move2 = MoveBuilder.create(player2, aHearts).now();
		round = round.playCard(move2);
		const move3 = MoveBuilder.create(player3, twoHearts).now();
		round = round.playCard(move3);

		expect(round.moves).toHaveLength(3);
		expect(round.isProgressStatus).toBe(true);
	});

	test('Finaliza na quarta jogada, preserva as jogadas e rejeita a quinta', () => {
		const player1 = PlayerBuilder.create().now();
		const player2 = PlayerBuilder.create().now();
		const aHearts = CardBuilder.create('A', 'hearts').now();
		const player3 = PlayerBuilder.create().now();
		const twoHearts = CardBuilder.create('2', 'hearts').now();
		const player4 = PlayerBuilder.create().now();
		const threeHearts = CardBuilder.create('3', 'hearts').now();
		let round = Round.initialize();
		const move1 = MoveBuilder.create(player1, sevenHearts).now();
		round = round.playCard(move1);
		const move2 = MoveBuilder.create(player2, aHearts).now();
		round = round.playCard(move2);
		const move3 = MoveBuilder.create(player3, twoHearts).now();
		round = round.playCard(move3);
		const move4 = MoveBuilder.create(player4, threeHearts).now();
		const finishedRound = round.playCard(move4);

		expect(round.moves).toHaveLength(3);
		expect(round.isProgressStatus).toBe(true);
		expect(finishedRound.id.equals(round.id)).toBe(true);
		expect(finishedRound.isFinishedStatus).toBe(true);
		expect(finishedRound.moves.map((registeredMove) => registeredMove.id.value)).toEqual(
			[move1, move2, move3, move4].map((registeredMove) => registeredMove.id.value),
		);

		const player5 = PlayerBuilder.create().now();
		const fourClubs = CardBuilder.create('4', 'clubs').now();
		const fifthMove = MoveBuilder.create(player5, fourClubs).now();
		expect(finishedRound.playCard(fifthMove)).toBe(finishedRound);
		expect(finishedRound.moves).toHaveLength(4);
	});
});
