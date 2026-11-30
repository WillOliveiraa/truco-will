import { Hand, TRUCO_REQUEST_STATUS } from '@/hand';
import Errors from '@/shared/constants/errors';
import { PaulistaCardRanking } from '@/shared/paulista-card-ranking';
import { Id } from '@/shared/vo';
import CardBuilder from '@/test/data/card-builder';
import HandBuilder from '@/test/data/hand-builder';
import MoveBuilder from '@/test/data/move-builder';
import PlayerBuilder from '@/test/data/player-builder';
import RoundBuilder from '@/test/data/round-builder';
import TeamBuilder from '@/test/data/team-builder';
import { describe, expect, jest, test } from '@jest/globals';

describe('Mão (Hand)', () => {
	const anaId = Id.new;
	const anaPlayer = PlayerBuilder.create().withId(anaId.value).withNickname('Ana').now();
	const player2 = PlayerBuilder.create().now();
	const teamA = TeamBuilder.create(anaPlayer).now();
	const teamB = TeamBuilder.create(player2).now();
	const turnCard = CardBuilder.create('7', 'diamonds').now();
	const ranking = new PaulistaCardRanking(turnCard);

	describe('Jogadas com cartas distribuídas', () => {
		const ace = CardBuilder.create('A', 'hearts').now();
		const queen = CardBuilder.create('Q', 'hearts').now();
		const king = CardBuilder.create('K', 'clubs').now();
		const jack = CardBuilder.create('J', 'clubs').now();
		const deal = [
			{ playerId: anaPlayer.id.value, cards: [ace, queen] },
			{ playerId: player2.id.value, cards: [king, jack] },
		];

		test('Rejeita a carta do adversário e mantém disponíveis as cartas dos dois jogadores', () => {
			const hand = Hand.initializeWithCards(teamA, teamB, ranking, deal);
			const opponentCardMove = MoveBuilder.create(anaPlayer, king).now();

			expect(hand.playCard(opponentCardMove)).toBe(hand);
			expect(hand.currentRound?.moves).toHaveLength(0);
			expect(hand.availableCardsFor(anaPlayer.id.value)).toEqual([ace, queen]);
			expect(hand.availableCardsFor(player2.id.value)).toEqual([king, jack]);
			expect(hand.availableCardsFor('jogador de fora')).toEqual([]);
			const changedCard = ace.clone({ ...ace.props, rank: '4' });
			expect(hand.playCard(MoveBuilder.create(anaPlayer, changedCard).now())).toBe(hand);
		});

		test('Consome a carta aceita e impede que ela seja jogada novamente na rodada seguinte', () => {
			const hand = Hand.initializeWithCards(teamA, teamB, ranking, deal);
			const firstMove = MoveBuilder.create(anaPlayer, ace).now();
			const afterFirstMove = hand.playCard(firstMove);

			expect(afterFirstMove.currentRound?.moves).toHaveLength(1);
			expect(afterFirstMove.availableCardsFor(anaPlayer.id.value)).toEqual([queen]);
			expect(hand.availableCardsFor(anaPlayer.id.value)).toEqual([ace, queen]);

			const nextRound = afterFirstMove.playCard(MoveBuilder.create(player2, king).now());
			expect(nextRound.rounds).toHaveLength(1);
			expect(nextRound.currentRound?.moves).toHaveLength(0);
			expect(nextRound.playCard(firstMove)).toBe(nextRound);

			const finishedHand = nextRound
				.playCard(MoveBuilder.create(anaPlayer, queen).now())
				.playCard(MoveBuilder.create(player2, jack).now());
			expect(finishedHand.result).toEqual({ type: 'win', teamId: teamA.id.value });
			expect(finishedHand.rounds).toHaveLength(2);
			expect(finishedHand.currentRound).toBeUndefined();
			expect(finishedHand.nextPlayerId).toBeUndefined();
			expect(finishedHand.availableCardsFor(anaPlayer.id.value)).toEqual([]);
		});

		test('Rejeita a jogada fora da vez mesmo quando a carta pertence ao jogador', () => {
			const hand = Hand.initializeWithCards(teamA, teamB, ranking, deal);
			const earlyMove = MoveBuilder.create(player2, king).now();

			expect(hand.nextPlayerId).toBe(anaPlayer.id.value);
			expect(hand.playCard(earlyMove)).toBe(hand);
			expect(hand.availableCardsFor(player2.id.value)).toEqual([king, jack]);

			const afterFirstMove = hand.playCard(MoveBuilder.create(anaPlayer, ace).now());
			expect(afterFirstMove.nextPlayerId).toBe(player2.id.value);
			expect(afterFirstMove.playCard(earlyMove).rounds).toHaveLength(1);
		});

		test('Rejeita uma distribuição com jogador ausente ou carta repetida', () => {
			expect(() => Hand.initializeWithCards(teamA, teamB, ranking, deal.slice(0, 1))).toThrow(Errors.INVALID_HAND_DEAL);
			expect(() => Hand.initializeWithCards(teamA, teamB, ranking, [deal[0], { ...deal[1], cards: [ace] }])).toThrow(
				Errors.INVALID_HAND_DEAL,
			);
			const repeatedId = ace.clone({ ...ace.props, rank: '4' });
			expect(() =>
				Hand.initializeWithCards(teamA, teamB, ranking, [deal[0], { ...deal[1], cards: [repeatedId] }]),
			).toThrow(Errors.INVALID_HAND_DEAL);
		});

		test('Conserva a carta quando a rodada rejeita a jogada', () => {
			const hand = Hand.initializeWithCards(teamA, teamB, ranking, deal);
			const round = hand.currentRound!;
			const rejection = jest.spyOn(round, 'playCard').mockReturnValue(round);

			try {
				expect(hand.playCard(MoveBuilder.create(anaPlayer, ace).now())).toBe(hand);
				expect(hand.availableCardsFor(anaPlayer.id.value)).toEqual([ace, queen]);
			} finally {
				rejection.mockRestore();
			}
		});

		test('Bloqueia jogadas com truco pendente e exige o fluxo de cartas para registrar rodadas', () => {
			const hand = Hand.initializeWithCards(teamA, teamB, ranking, deal);
			const move = MoveBuilder.create(anaPlayer, ace).now();
			const pendingHand = hand.requestTruco(teamA.id.value);
			const externalRound = RoundBuilder.create(teamA, teamB, ranking)
				.withMoves(move, MoveBuilder.create(player2, king).now())
				.now();

			expect(pendingHand.playCard(move)).toBe(pendingHand);
			expect(hand.registerRound(externalRound)).toBe(hand);

			const handWithoutCards = Hand.initialize(teamA, teamB);
			expect(handWithoutCards.availableCardsFor(anaPlayer.id.value)).toEqual([]);
			expect(handWithoutCards.nextPlayerId).toBeUndefined();
			expect(handWithoutCards.playCard(move)).toBe(handWithoutCards);
		});
	});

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

	test('Encerra a mão quando a mesma equipe vence duas rodadas seguidas', () => {
		const hand = HandBuilder.create(teamA, teamB).now();

		const afterFirstRound = hand.registerRound(firstWinForTeamA);
		expect(afterFirstRound.isFinished).toBe(false);
		expect(afterFirstRound.result).toBeUndefined();
		expect(afterFirstRound.rounds).toEqual([firstWinForTeamA]);

		const afterSecondRound = afterFirstRound.registerRound(secondWinForTeamA);
		expect(afterSecondRound.isFinished).toBe(true);
		expect(afterSecondRound.result).toEqual({ type: 'win', teamId: teamA.id.value });
		expect(afterSecondRound.rounds).toEqual([firstWinForTeamA, secondWinForTeamA]);
		expect(afterSecondRound.id.equals(hand.id)).toBe(true);
		expect(hand.rounds).toHaveLength(0);
	});

	test('Registra uma primeira rodada empatada e mantém a mão em andamento', () => {
		const drawnRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('3', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('3', 'clubs').now()).now(),
			)
			.now();
		const hand = HandBuilder.create(teamA, teamB).now();
		const updatedHand = hand.registerRound(drawnRound);

		expect(drawnRound.result).toEqual({ type: 'draw' });
		expect(updatedHand.rounds).toEqual([drawnRound]);
		expect(updatedHand.isFinished).toBe(false);
		expect(updatedHand.result).toBeUndefined();
	});

	test('Ignora uma rodada vencedora que já foi registrada', () => {
		const hand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA).now();
		const duplicateRound = firstWinForTeamA.clone(firstWinForTeamA.props);

		expect(hand.registerRound(duplicateRound)).toBe(hand);
		expect(hand.rounds).toEqual([firstWinForTeamA]);
		expect(hand.isFinished).toBe(false);
	});

	test('Ignora uma nova rodada finalizada depois que a mão termina', () => {
		const hand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA, secondWinForTeamA).now();
		const extraRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('5', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('Q', 'clubs').now()).now(),
			)
			.now();

		expect(hand.isFinished).toBe(true);
		expect(hand.registerRound(extraRound)).toBe(hand);
		expect(hand.rounds).toEqual([firstWinForTeamA, secondWinForTeamA]);
		expect(hand.result).toEqual({ type: 'win', teamId: teamA.id.value });
	});

	test('Ignora uma rodada ainda em andamento', () => {
		const hand = HandBuilder.create(teamA, teamB).now();
		const unfinishedRound = RoundBuilder.create(teamA, teamB, ranking).withMoves(firstWinForTeamA.moves[0]).now();

		expect(unfinishedRound.isProgressStatus).toBe(true);
		expect(hand.registerRound(unfinishedRound)).toBe(hand);
		expect(hand.rounds).toHaveLength(0);
	});

	test.each([
		{ description: 'sem resultado', result: undefined },
		{ description: 'com vitória sem equipe identificada', result: { type: 'win' as const } },
	])('Mantém a mão aberta ao registrar uma rodada finalizada $description', ({ result }) => {
		const hand = HandBuilder.create(teamA, teamB).now();
		const round = firstWinForTeamA.clone({ ...firstWinForTeamA.props, result });

		expect(round.isFinishedStatus).toBe(true);

		const updatedHand = hand.registerRound(round);
		expect(updatedHand.rounds).toEqual([round]);
		expect(updatedHand.isFinished).toBe(false);
		expect(updatedHand.result).toBeUndefined();
	});

	test('Ignora uma rodada finalizada que pertence a outra equipe', () => {
		const hand = HandBuilder.create(teamA, teamB).now();
		const outsider = PlayerBuilder.create(undefined, 'Carla').now();
		const otherTeam = TeamBuilder.create(outsider).now();
		const otherRound = RoundBuilder.create(teamA, otherTeam, ranking)
			.withMoves(
				firstWinForTeamA.moves[0],
				MoveBuilder.create(outsider, CardBuilder.create('3', 'diamonds').now()).now(),
			)
			.now();

		expect(otherRound.isFinishedStatus).toBe(true);
		expect(hand.registerRound(otherRound)).toBe(hand);
		expect(hand.rounds).toHaveLength(0);
	});

	test('A terceira rodada decide a mão quando cada equipe vence uma das duas primeiras', () => {
		const firstRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('Q', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('3', 'clubs').now()).now(),
			)
			.now();
		const secondRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('2', 'clubs').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('Q', 'spades').now()).now(),
			)
			.now();
		const thirdRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('J', 'diamonds').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('A', 'clubs').now()).now(),
			)
			.now();
		const hand = HandBuilder.create(teamA, teamB).now();

		const afterFirstRound = hand.registerRound(firstRound);
		expect(afterFirstRound.isFinished).toBe(false);
		expect(afterFirstRound.result).toBeUndefined();
		expect(afterFirstRound.rounds).toEqual([firstRound]);

		const afterSecondRound = afterFirstRound.registerRound(secondRound);
		expect(afterSecondRound.isFinished).toBe(false);
		expect(afterSecondRound.result).toBeUndefined();
		expect(afterSecondRound.rounds).toEqual([firstRound, secondRound]);

		const afterThirdRound = afterSecondRound.registerRound(thirdRound);
		expect(afterThirdRound.isFinished).toBe(true);
		expect(afterThirdRound.result).toEqual({ type: 'win', teamId: teamB.id.value });
		expect(afterThirdRound.rounds).toEqual([firstRound, secondRound, thirdRound]);
		expect(afterThirdRound.id.equals(hand.id)).toBe(true);
		expect(hand.rounds).toHaveLength(0);
	});

	test('A equipe que vence a primeira rodada ganha a mão se a segunda empatar', () => {
		const drawnRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('3', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('3', 'clubs').now()).now(),
			)
			.now();
		const hand = HandBuilder.create(teamA, teamB).now();
		const afterFirstRound = hand.registerRound(firstWinForTeamA);
		const afterSecondRound = afterFirstRound.registerRound(drawnRound);

		expect(afterFirstRound.isFinished).toBe(false);
		expect(drawnRound.result).toEqual({ type: 'draw' });
		expect(afterSecondRound.isFinished).toBe(true);
		expect(afterSecondRound.result).toEqual({ type: 'win', teamId: teamA.id.value });
		expect(afterSecondRound.rounds).toEqual([firstWinForTeamA, drawnRound]);
		expect(afterSecondRound.id.equals(hand.id)).toBe(true);
		expect(hand.rounds).toHaveLength(0);
	});

	test('A equipe que vence a segunda rodada ganha a mão se a primeira empatar', () => {
		const drawnRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('3', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('3', 'clubs').now()).now(),
			)
			.now();
		const hand = HandBuilder.create(teamA, teamB).now();
		const afterFirstRound = hand.registerRound(drawnRound);
		const afterSecondRound = afterFirstRound.registerRound(firstWinForTeamA);

		expect(afterFirstRound.isFinished).toBe(false);
		expect(afterSecondRound.isFinished).toBe(true);
		expect(afterSecondRound.result).toEqual({ type: 'win', teamId: teamA.id.value });
		expect(afterSecondRound.rounds).toEqual([drawnRound, firstWinForTeamA]);
		expect(afterSecondRound.id.equals(hand.id)).toBe(true);
		expect(hand.rounds).toHaveLength(0);
	});

	test('A equipe que vence a terceira rodada ganha a mão após dois empates', () => {
		const firstDrawnRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('3', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('3', 'diamonds').now()).now(),
			)
			.now();
		const secondDrawnRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('2', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('2', 'diamonds').now()).now(),
			)
			.now();
		const hand = HandBuilder.create(teamA, teamB).withRounds(firstDrawnRound, secondDrawnRound).now();

		expect(hand.rounds).toEqual([firstDrawnRound, secondDrawnRound]);
		expect(hand.isFinished).toBe(false);

		const finishedHand = hand.registerRound(firstWinForTeamA);
		expect(finishedHand.isFinished).toBe(true);
		expect(finishedHand.result).toEqual({ type: 'win', teamId: teamA.id.value });
	});

	test('A equipe que vence a primeira rodada ganha a mão se cada equipe vencer uma e a terceira empatar', () => {
		const winForTeamB = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('2', 'clubs').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('Q', 'spades').now()).now(),
			)
			.now();
		const drawnRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('A', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('A', 'clubs').now()).now(),
			)
			.now();
		const hand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA, winForTeamB).now();

		expect(hand.rounds).toEqual([firstWinForTeamA, winForTeamB]);
		expect(hand.isFinished).toBe(false);

		const finishedHand = hand.registerRound(drawnRound);
		expect(finishedHand.isFinished).toBe(true);
		expect(finishedHand.result).toEqual({ type: 'win', teamId: teamA.id.value });
	});

	test('A mão fica empatada quando há empate nas 3 rodadas', () => {
		const firstDrawnRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('3', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('3', 'clubs').now()).now(),
			)
			.now();
		const secondDrawnRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('2', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('2', 'clubs').now()).now(),
			)
			.now();
		const thirdDrawnRound = RoundBuilder.create(teamA, teamB, ranking)
			.withMoves(
				MoveBuilder.create(anaPlayer, CardBuilder.create('A', 'hearts').now()).now(),
				MoveBuilder.create(player2, CardBuilder.create('A', 'clubs').now()).now(),
			)
			.now();
		const hand = HandBuilder.create(teamA, teamB).now();
		const afterFirstRound = hand.registerRound(firstDrawnRound);
		const afterSecondRound = afterFirstRound.registerRound(secondDrawnRound);
		const afterThirdRound = afterSecondRound.registerRound(thirdDrawnRound);

		expect(afterFirstRound.isFinished).toBe(false);
		expect(afterSecondRound.isFinished).toBe(false);
		expect(afterThirdRound.isFinished).toBe(true);
		expect(afterThirdRound.result).toEqual({ type: 'draw' });
		expect(afterThirdRound.rounds).toEqual([firstDrawnRound, secondDrawnRound, thirdDrawnRound]);
		expect(afterThirdRound.id.equals(hand.id)).toBe(true);
		expect(hand.rounds).toHaveLength(0);
	});

	// Pontuação

	test('Preserva o valor de três pontos até o encerramento da mão', () => {
		const hand = HandBuilder.create(teamA, teamB).withHandScore(3).now();

		const afterFirstRound = hand.registerRound(firstWinForTeamA);
		expect(afterFirstRound.isFinished).toBe(false);
		expect(afterFirstRound.result).toBeUndefined();
		expect(afterFirstRound.rounds).toEqual([firstWinForTeamA]);

		const afterSecondRound = afterFirstRound.registerRound(secondWinForTeamA);
		expect(afterSecondRound.handScore).toBe(3);
		expect(afterSecondRound.isFinished).toBe(true);
		expect(afterSecondRound.result).toEqual({ type: 'win', teamId: teamA.id.value });
		expect(afterSecondRound.rounds).toEqual([firstWinForTeamA, secondWinForTeamA]);
		expect(afterSecondRound.id.equals(hand.id)).toBe(true);
		expect(hand.rounds).toHaveLength(0);
	});

	test('Mantém a mão valendo um ponto até a equipe adversária aceitar o truco', () => {
		const hand = HandBuilder.create(teamA, teamB).now();

		const afterFirstRound = hand.registerRound(firstWinForTeamA);
		expect(afterFirstRound.handScore).toBe(1);

		const trucoRequested = afterFirstRound.requestTruco(teamA.id.value);
		expect(trucoRequested.trucoRequest).toEqual({
			teamId: teamA.id.value,
			status: TRUCO_REQUEST_STATUS.PENDING,
			score: 3,
		});
		expect(trucoRequested.handScore).toBe(1);
		expect(trucoRequested.rounds).toEqual([firstWinForTeamA]);
		expect(trucoRequested.acceptTruco(teamA.id.value)).toBe(trucoRequested);

		const trucoAccepted = trucoRequested.acceptTruco(teamB.id.value);
		expect(trucoAccepted.trucoRequest?.status).toBe(TRUCO_REQUEST_STATUS.FINISHED);
		expect(trucoAccepted.handScore).toBe(3);
		expect(trucoAccepted.rounds).toEqual([firstWinForTeamA]);
		expect(trucoRequested.handScore).toBe(1);
	});

	test('A mão termina quando a outra equipe recusa o pedido de truco', () => {
		const hand = HandBuilder.create(teamA, teamB).now();

		const afterFirstRound = hand.registerRound(firstWinForTeamA);
		expect(afterFirstRound.handScore).toBe(1);

		const trucoRequested = afterFirstRound.requestTruco(teamA.id.value);
		expect(trucoRequested.declineTruco(teamA.id.value)).toBe(trucoRequested);

		const finishedHand = trucoRequested.declineTruco(teamB.id.value);
		expect(finishedHand.trucoRequest).toBeUndefined();
		expect(finishedHand.handScore).toBe(1);
		expect(finishedHand.isFinished).toBe(true);
		expect(finishedHand.result).toEqual({ type: 'win', teamId: teamA.id.value });
		expect(finishedHand.rounds).toEqual([firstWinForTeamA]);
		expect(trucoRequested.isFinished).toBe(false);
	});

	test('Aguarda a resposta ao truco antes de registrar outra rodada', () => {
		const hand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA).now();
		const pendingHand = hand.requestTruco(teamA.id.value);

		expect(pendingHand.trucoRequest?.status).toBe(TRUCO_REQUEST_STATUS.PENDING);
		expect(pendingHand.requestTruco(teamB.id.value)).toBe(pendingHand);
		expect(pendingHand.registerRound(secondWinForTeamA)).toBe(pendingHand);
		expect(pendingHand.rounds).toEqual([firstWinForTeamA]);
		expect(pendingHand.isFinished).toBe(false);

		const acceptedHand = pendingHand.acceptTruco(teamB.id.value);
		const finishedHand = acceptedHand.registerRound(secondWinForTeamA);
		expect(finishedHand.rounds).toEqual([firstWinForTeamA, secondWinForTeamA]);
		expect(finishedHand.isFinished).toBe(true);
	});

	test.each([
		{ description: 'ao responder ao truco pendente', acceptFirst: false },
		{ description: 'depois de aceitar o truco', acceptFirst: true },
	])('A equipe adversária pode pedir seis $description', ({ acceptFirst }) => {
		const hand = HandBuilder.create(teamA, teamB).withRounds(firstWinForTeamA).now();
		const requestedHand = hand.requestTruco(teamA.id.value);
		const handBeforeRaise = acceptFirst ? requestedHand.acceptTruco(teamB.id.value) : requestedHand;

		expect(hand.increaseTruco(teamB.id.value)).toBe(hand);
		expect(handBeforeRaise.increaseTruco(teamA.id.value)).toBe(handBeforeRaise);
		const raisedHand = handBeforeRaise.increaseTruco(teamB.id.value);

		expect(raisedHand.handScore).toBe(3);
		expect(raisedHand.trucoRequest).toEqual({
			teamId: teamB.id.value,
			status: TRUCO_REQUEST_STATUS.PENDING,
			score: 6,
		});
		expect(raisedHand.rounds).toEqual([firstWinForTeamA]);
		expect(raisedHand.registerRound(secondWinForTeamA)).toBe(raisedHand);
		expect(raisedHand.increaseTruco(teamB.id.value)).toBe(raisedHand);

		const acceptedHand = raisedHand.acceptTruco(teamA.id.value);
		expect(acceptedHand.handScore).toBe(6);
		expect(acceptedHand.trucoRequest?.status).toBe(TRUCO_REQUEST_STATUS.FINISHED);

		const declinedHand = raisedHand.declineTruco(teamA.id.value);
		expect(declinedHand.handScore).toBe(3);
		expect(declinedHand.result).toEqual({ type: 'win', teamId: teamB.id.value });
	});

	test('Alterna as equipes nos pedidos de nove e doze e encerra os aumentos em doze', () => {
		const hand = HandBuilder.create(teamA, teamB).now();
		const sixRequested = hand.requestTruco(teamA.id.value).increaseTruco(teamB.id.value);
		const nineRequested = sixRequested.increaseTruco(teamA.id.value);

		expect(nineRequested.handScore).toBe(6);
		expect(nineRequested.trucoRequest).toEqual({
			teamId: teamA.id.value,
			status: TRUCO_REQUEST_STATUS.PENDING,
			score: 9,
		});
		expect(nineRequested.declineTruco(teamB.id.value)).toMatchObject({
			handScore: 6,
			isFinished: true,
			result: { type: 'win', teamId: teamA.id.value },
		});

		const nineAccepted = nineRequested.acceptTruco(teamB.id.value);
		expect(nineAccepted.handScore).toBe(9);

		const twelveRequested = nineAccepted.increaseTruco(teamB.id.value);
		expect(twelveRequested.handScore).toBe(9);
		expect(twelveRequested.trucoRequest).toEqual({
			teamId: teamB.id.value,
			status: TRUCO_REQUEST_STATUS.PENDING,
			score: 12,
		});
		expect(twelveRequested.declineTruco(teamA.id.value)).toMatchObject({
			handScore: 9,
			isFinished: true,
			result: { type: 'win', teamId: teamB.id.value },
		});
		expect(twelveRequested.increaseTruco(teamA.id.value)).toBe(twelveRequested);

		const twelveAccepted = twelveRequested.acceptTruco(teamA.id.value);
		expect(twelveAccepted.handScore).toBe(12);
		expect(twelveAccepted.increaseTruco(teamA.id.value)).toBe(twelveAccepted);
	});
});
