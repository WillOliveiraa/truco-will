import { Match, PaulistaCardRanking } from '@/index';
import { Id } from '@/shared/vo';
import CardBuilder from '@/test/data/card-builder';
import HandBuilder from '@/test/data/hand-builder';
import MoveBuilder from '@/test/data/move-builder';
import PlayerBuilder from '@/test/data/player-builder';
import RoundBuilder from '@/test/data/round-builder';
import TeamBuilder from '@/test/data/team-builder';
import { describe, expect, test } from '@jest/globals';

describe('Partida (Match)', () => {
	const anaId = Id.new;
	const anaPlayer = PlayerBuilder.create().withId(anaId.value).withNickname('Ana').now();
	const player2 = PlayerBuilder.create().now();
	const teamA = TeamBuilder.create(anaPlayer).now();
	const teamB = TeamBuilder.create(player2).now();
	const turnCard = CardBuilder.create('7', 'diamonds').now();
	const ranking = new PaulistaCardRanking(turnCard);
	const firstWinForTeamA = RoundBuilder.create(teamA, teamB, ranking)
		.withMoves(
			MoveBuilder.create(anaPlayer, CardBuilder.create('Q', 'hearts').now()).now(),
			MoveBuilder.create(player2, CardBuilder.create('3', 'clubs').now()).now(),
		)
		.now();
	const secondWinForTeamA = RoundBuilder.create(teamA, teamB, ranking)
		.withMoves(
			MoveBuilder.create(anaPlayer, CardBuilder.create('Q', 'spades').now()).now(),
			MoveBuilder.create(player2, CardBuilder.create('2', 'clubs').now()).now(),
		)
		.now();

	test('Soma um ponto apenas à equipe vencedora da mão', () => {
		const hand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA, secondWinForTeamA).now();
		const match = Match.initialize(teamA, teamB);
		const updatedMatch = match.registerScore(hand);

		expect(hand.result).toEqual({ type: 'win', teamId: teamA.id.value });
		expect(updatedMatch.score).toEqual({
			teamA: { id: teamA.id.value, score: 1 },
			teamB: { id: teamB.id.value, score: 0 },
		});
		expect(updatedMatch.hands).toEqual([hand]);
		expect(updatedMatch.id.equals(match.id)).toBe(true);
		expect(match.score.teamA.score).toBe(0);
	});
});
