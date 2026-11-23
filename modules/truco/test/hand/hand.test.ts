import { Hand } from '@/hand';
import { PaulistaCardRanking } from '@/shared/paulista-card-ranking';
import { Id } from '@/shared/vo';
import CardBuilder from '@/test/data/card-builder';
import MoveBuilder from '@/test/data/move-builder';
import PlayerBuilder from '@/test/data/player-builder';
import RoundBuilder from '@/test/data/round-builder';
import TeamBuilder from '@/test/data/team-builder';
import { describe, expect, test } from '@jest/globals';

describe('Mão (Hand)', () => {
	const anaId = Id.new;
	const anaPlayer = PlayerBuilder.create().withId(anaId.value).withNickname('Ana').now();
	const player2 = PlayerBuilder.create().now();
	const teamA = TeamBuilder.create(anaPlayer).now();
	const teamB = TeamBuilder.create(player2).now();

	test('Encerra a mão quando a mesma equipe vence duas rodadas seguidas', () => {
		const turnCard = CardBuilder.create('7', 'diamonds').now();
		const ranking = new PaulistaCardRanking(turnCard);
		const firstRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('Q', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('3', 'clubs').now()).now(),
			)
			.now();
		const secondRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('Q', 'spades').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('2', 'clubs').now()).now(),
			)
			.now();
		const hand = Hand.initialize(teamA, teamB);

		const afterFirstRound = hand.registerRound(firstRound);
		expect(afterFirstRound.isFinished).toBe(false);
		expect(afterFirstRound.result).toBeUndefined();
		expect(afterFirstRound.rounds).toEqual([firstRound]);

		const afterSecondRound = afterFirstRound.registerRound(secondRound);
		expect(afterSecondRound.isFinished).toBe(true);
		expect(afterSecondRound.result).toEqual({ type: 'win', teamId: teamA.id.value });
		expect(afterSecondRound.rounds).toEqual([firstRound, secondRound]);
		expect(afterSecondRound.id.equals(hand.id)).toBe(true);
		expect(hand.rounds).toHaveLength(0);
	});
});
