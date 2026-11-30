import { PaulistaCardRanking } from '@/index';
import { Id } from '@/shared/vo';
import CardBuilder from '@/test/data/card-builder';
import HandBuilder from '@/test/data/hand-builder';
import MatchBuilder from '@/test/data/match-builder';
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
		const match = MatchBuilder.create(teamA, teamB).now();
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

	test('Soma três pontos à equipe vencedora quando o truco é aceito e a mão termina em jogo', () => {
		const hand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA).now();
		const acceptedHand = hand.requestTruco(teamA.id.value).acceptTruco(teamB.id.value);
		const finishedHand = acceptedHand.registerRound(secondWinForTeamA);
		const match = MatchBuilder.create(teamA, teamB).now();

		expect(finishedHand.result).toEqual({ type: 'win', teamId: teamA.id.value });
		expect(match.registerScore(finishedHand).score).toEqual({
			teamA: { id: teamA.id.value, score: 3 },
			teamB: { id: teamB.id.value, score: 0 },
		});
	});

	test('Soma um ponto à equipe que pediu truco quando a adversária recusa', () => {
		const hand = HandBuilder.create(teamA, teamB).now();
		const finishedHand = hand.requestTruco(teamB.id.value).declineTruco(teamA.id.value);
		const match = MatchBuilder.create(teamA, teamB).now();

		expect(finishedHand.result).toEqual({ type: 'win', teamId: teamB.id.value });
		expect(match.registerScore(finishedHand).score).toEqual({
			teamA: { id: teamA.id.value, score: 0 },
			teamB: { id: teamB.id.value, score: 1 },
		});
	});

	test('Encerra a partida aos doze pontos e ignora pontuações posteriores', () => {
		const winningHands = Array.from({ length: 13 }, () => {
			const rounds = [
				{ manilha: 'hearts', opponentRank: '3' },
				{ manilha: 'spades', opponentRank: '2' },
			] as const;
			const finishedRounds = rounds.map(({ manilha, opponentRank }) =>
				RoundBuilder.create(teamA, teamB, ranking)
					.withMoves(
						MoveBuilder.create(anaPlayer, CardBuilder.create('Q', manilha).now()).now(),
						MoveBuilder.create(player2, CardBuilder.create(opponentRank, 'clubs').now()).now(),
					)
					.now(),
			);
			return HandBuilder.create(teamA, teamB)
				.withRounds(...finishedRounds)
				.now();
		});
		const match = MatchBuilder.create(teamA, teamB)
			.withHands(...winningHands.slice(0, 11))
			.now();

		expect(match.score.teamA.score).toBe(11);
		expect(match.teamWon).toBeUndefined();

		const finishedMatch = match.registerScore(winningHands[11]);
		expect(finishedMatch.score.teamA.score).toBe(12);
		expect(finishedMatch.score.teamB.score).toBe(0);
		expect(finishedMatch.teamWon).toBe(teamA.id.value);
		expect(finishedMatch.hands).toHaveLength(12);
		expect(finishedMatch.registerScore(winningHands[12])).toBe(finishedMatch);
	});

	test('A equipe B vence a partida ao ganhar uma mão valendo doze pontos', () => {
		const rounds = (['hearts', 'spades'] as const).map((suit, index) =>
			RoundBuilder.create(teamA, teamB, ranking)
				.withMoves(
					MoveBuilder.create(anaPlayer, CardBuilder.create(index === 0 ? '3' : '2', 'clubs').now()).now(),
					MoveBuilder.create(player2, CardBuilder.create('Q', suit).now()).now(),
				)
				.now(),
		);
		const finishedHand = HandBuilder.create(teamA, teamB)
			.now()
			.requestTruco(teamA.id.value)
			.increaseTruco(teamB.id.value)
			.increaseTruco(teamA.id.value)
			.increaseTruco(teamB.id.value)
			.acceptTruco(teamA.id.value)
			.registerRound(rounds[0])
			.registerRound(rounds[1]);
		const finishedMatch = MatchBuilder.create(teamA, teamB).now().registerScore(finishedHand);

		expect(finishedMatch.teamWon).toBe(teamB.id.value);
		expect(finishedMatch.score.teamA.score).toBe(0);
		expect(finishedMatch.score.teamB.score).toBe(12);
	});

	test('Atualiza o placar para um a um quando cada equipe vence uma mão', () => {
		const firstHand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA, secondWinForTeamA).now();
		const firstWinForTeamB = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('3', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('Q', 'clubs').now()).now(),
			)
			.now();
		const secondWinForTeamB = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('2', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('Q', 'diamonds').now()).now(),
			)
			.now();
		const secondHand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamB, secondWinForTeamB).now();
		const match = MatchBuilder.create(teamA, teamB).withHands(firstHand).now();

		const updatedMatch = match.registerScore(secondHand);

		expect(secondHand.result).toEqual({ type: 'win', teamId: teamB.id.value });
		expect(updatedMatch.score).toEqual({
			teamA: { id: teamA.id.value, score: 1 },
			teamB: { id: teamB.id.value, score: 1 },
		});
		expect(updatedMatch.hands).toEqual([firstHand, secondHand]);
	});

	test('Registra uma mão empatada sem alterar o placar', () => {
		const firstHand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA, secondWinForTeamA).now();
		const drawnRounds = (['4', '5', '6'] as const).map((rank) =>
			RoundBuilder.create(teamA, teamB, ranking)
				.withMoves(
					MoveBuilder.create(anaPlayer, CardBuilder.create(rank, 'hearts').now()).now(),
					MoveBuilder.create(player2, CardBuilder.create(rank, 'clubs').now()).now(),
				)
				.now(),
		);
		const drawnHand = HandBuilder.create(teamA, teamB)
			.withRounds(...drawnRounds)
			.now();
		const match = MatchBuilder.create(teamA, teamB).withHands(firstHand).now();

		const updatedMatch = match.registerScore(drawnHand);

		expect(drawnHand.result).toEqual({ type: 'draw' });
		expect(updatedMatch.score).toEqual({
			teamA: { id: teamA.id.value, score: 1 },
			teamB: { id: teamB.id.value, score: 0 },
		});
		expect(updatedMatch.hands).toEqual([firstHand, drawnHand]);
	});

	test.each([
		{ secondHandScore: 1, totalScore: 2 },
		{ secondHandScore: 3, totalScore: 4 },
	])(
		'Acumula $totalScore pontos após uma mão comum e outra de $secondHandScore ponto(s)',
		({ secondHandScore, totalScore }) => {
			const firstHand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA, secondWinForTeamA).now();
			const secondHandRanking = new PaulistaCardRanking(CardBuilder.create('6', 'diamonds').now());
			const firstRoundOfSecondHand = RoundBuilder.create(teamA, teamB, secondHandRanking)
				.withMoves(
					MoveBuilder.create(anaPlayer, CardBuilder.create('7', 'hearts').now()).now(),
					MoveBuilder.create(player2, CardBuilder.create('3', 'clubs').now()).now(),
				)
				.now();
			const secondRoundOfSecondHand = RoundBuilder.create(teamA, teamB, secondHandRanking)
				.withMoves(
					MoveBuilder.create(anaPlayer, CardBuilder.create('7', 'spades').now()).now(),
					MoveBuilder.create(player2, CardBuilder.create('2', 'clubs').now()).now(),
				)
				.now();
			const secondHand = HandBuilder.create(teamA, teamB)
				.withHandScore(secondHandScore)
				.withRounds(firstRoundOfSecondHand, secondRoundOfSecondHand)
				.now();
			const match = MatchBuilder.create(teamA, teamB).now();
			const afterFirstHand = match.registerScore(firstHand);
			const afterSecondHand = afterFirstHand.registerScore(secondHand);

			expect(afterFirstHand.score).toEqual({
				teamA: { id: teamA.id.value, score: 1 },
				teamB: { id: teamB.id.value, score: 0 },
			});
			expect(afterSecondHand.score).toEqual({
				teamA: { id: teamA.id.value, score: totalScore },
				teamB: { id: teamB.id.value, score: 0 },
			});
			expect(afterSecondHand.hands).toEqual([firstHand, secondHand]);
			expect(afterSecondHand.id.equals(match.id)).toBe(true);
			expect(match.score.teamA.score).toBe(0);
		},
	);
});
