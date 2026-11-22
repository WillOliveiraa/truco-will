import { ROUND_STATUS } from '@/round';
import Errors from '@/shared/constants/errors';
import type { CardRanking } from '@/shared/card-ranking';
import { PaulistaCardRanking } from '@/shared/paulista-card-ranking';
import { Id } from '@/shared/vo';
import CardBuilder from '@/test/data/card-builder';
import MoveBuilder from '@/test/data/move-builder';
import PlayerBuilder from '@/test/data/player-builder';
import RoundBuilder from '@/test/data/round-builder';
import TeamBuilder from '@/test/data/team-builder';
import { describe, expect, test } from '@jest/globals';

describe('Rodadas', () => {
	const anaId = Id.new;
	const anaPlayer = PlayerBuilder.create().withId(anaId.value).withNickname('Ana').now();
	const player2 = PlayerBuilder.create().now();
	const sevenHearts = CardBuilder.create('7', 'hearts').now();
	const move = MoveBuilder.create(anaPlayer, sevenHearts).now();
	const teamA = TeamBuilder.create(anaPlayer).now();
	const teamB = TeamBuilder.create(player2).now();

	test('Deve iniciar uma rodada', () => {
		const round = RoundBuilder.create(teamA, teamB).now();
		expect(round.status).toBe(ROUND_STATUS.IN_PROGRESS);
		expect(round.isProgressStatus).toBe(true);
	});

	test('Rejeita equipes iguais, desequilibradas, com mais de três jogadores ou com jogador repetido', () => {
		const players = Array.from({ length: 8 }, () => PlayerBuilder.create().now());
		const firstTeam = TeamBuilder.create(...players.slice(0, 4)).now();
		const secondTeam = TeamBuilder.create(...players.slice(4)).now();
		const overlappingTeam = TeamBuilder.create(anaPlayer).now();

		for (const [left, right] of [
			[teamA, teamA],
			[firstTeam, teamB],
			[firstTeam, secondTeam],
			[teamA, overlappingTeam],
		]) {
			expect(() => RoundBuilder.create(left, right).now()).toThrow(Errors.INVALID_ROUND_TEAMS);
		}
	});

	test('Dado que um jogador A jogou uma carta, a rodada deve registrar essa carta', () => {
		const round = RoundBuilder.create(teamA, teamB).now();
		const updatedRound = round.playCard(move);
		expect(updatedRound.isProgressStatus).toBe(true);
		expect(updatedRound.moves[0].props).toEqual(move.props);
		expect(round.moves).toHaveLength(0);
	});

	test('Dado que um jogador A tentar jogar mais de uma carta na mesma rodada', () => {
		const player2 = PlayerBuilder.create().withId(anaId.value).withNickname('Ana').now();
		const move2 = MoveBuilder.create(player2, sevenHearts).now();

		const updatedRound = RoundBuilder.create(teamA, teamB).withMoves(move).now();
		expect(updatedRound.playCard(move2)).toBe(updatedRound);
		expect(updatedRound.moves.map((registeredMove) => registeredMove.id.value)).toEqual([move.id.value]);
	});

	test('A rodada continua em progresso após 3 jogadas de jogadores diferentes', () => {
		const player1 = PlayerBuilder.create().now();
		const player2 = PlayerBuilder.create().now();
		const aHearts = CardBuilder.create('A', 'hearts').now();
		const player3 = PlayerBuilder.create().now();
		const twoHearts = CardBuilder.create('2', 'hearts').now();
		const move1 = MoveBuilder.create(player1, sevenHearts).now();
		const move2 = MoveBuilder.create(player2, aHearts).now();
		const move3 = MoveBuilder.create(player3, twoHearts).now();
		const firstTeam = TeamBuilder.create(player1, player3).now();
		const secondTeam = TeamBuilder.create(player2, PlayerBuilder.create().now()).now();
		const round = RoundBuilder.create(firstTeam, secondTeam).withMoves(move1, move2).now().playCard(move3);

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
		const move1 = MoveBuilder.create(player1, sevenHearts).now();
		const move2 = MoveBuilder.create(player2, aHearts).now();
		const move3 = MoveBuilder.create(player3, twoHearts).now();
		const move4 = MoveBuilder.create(player4, threeHearts).now();
		const firstTeam = TeamBuilder.create(player1, player3).now();
		const secondTeam = TeamBuilder.create(player2, player4).now();
		const round = RoundBuilder.create(firstTeam, secondTeam).withMoves(move1, move2, move3).now();
		const finishedRound = round.playCard(move4);

		expect(round.moves).toHaveLength(3);
		expect(round.isProgressStatus).toBe(true);
		expect(finishedRound.id.equals(round.id)).toBe(true);
		expect(finishedRound.teamA.id.equals(firstTeam.id)).toBe(true);
		expect(finishedRound.teamB.id.equals(secondTeam.id)).toBe(true);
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

	test('Rejeita um jogador de fora enquanto a rodada de um contra um está em andamento', () => {
		const player1 = PlayerBuilder.create().now();
		const team1 = TeamBuilder.create(player1).now();
		const player2 = PlayerBuilder.create().now();
		const team2 = TeamBuilder.create(player2).now();
		const player3 = PlayerBuilder.create().now();
		const aHearts = CardBuilder.create('A', 'hearts').now();
		const twoHearts = CardBuilder.create('2', 'hearts').now();

		const move1 = MoveBuilder.create(player1, sevenHearts).now();
		const move2 = MoveBuilder.create(player2, aHearts).now();
		const move3 = MoveBuilder.create(player3, twoHearts).now();
		const round = RoundBuilder.create(team1, team2).withMoves(move1).now();

		expect(round.isProgressStatus).toBe(true);
		expect(round.playCard(move3)).toBe(round);
		expect(round.moves).toHaveLength(1);

		const finishedRound = round.playCard(move2);
		expect(finishedRound.isFinishedStatus).toBe(true);
		expect(finishedRound.moves).toHaveLength(2);
	});

	test('Encerra uma rodada de três contra três após a sexta jogada', () => {
		const players = Array.from({ length: 6 }, () => PlayerBuilder.create().now());
		const firstTeam = TeamBuilder.create(...players.slice(0, 3)).now();
		const secondTeam = TeamBuilder.create(...players.slice(3)).now();
		const moves = players.map((player) => MoveBuilder.create(player, sevenHearts).now());
		const round = RoundBuilder.create(firstTeam, secondTeam)
			.withMoves(...moves.slice(0, 5))
			.now();

		expect(round.isProgressStatus).toBe(true);
		expect(round.moves).toHaveLength(5);

		const finishedRound = round.playCard(moves[5]);
		expect(finishedRound.isFinishedStatus).toBe(true);
		expect(finishedRound.moves).toHaveLength(6);
	});

	test('Dá a vitória à equipe que joga a única manilha da rodada', () => {
		const ranking = new PaulistaCardRanking(CardBuilder.create('7', 'diamonds').now());
		const manilha = MoveBuilder.create(anaPlayer, CardBuilder.create('Q', 'hearts').now()).now();
		const commonMove = MoveBuilder.create(player2, CardBuilder.create('3', 'clubs').now()).now();
		const round = RoundBuilder.create(teamA, teamB, ranking).withMoves(commonMove, manilha).now();

		expect(round.isFinishedStatus).toBe(true);
		expect(round.result).toEqual({ type: 'win', teamId: teamA.id.value });
	});

	test('Declara empate quando as cartas mais fortes são de equipes adversárias', () => {
		const sameRankMove = MoveBuilder.create(player2, CardBuilder.create('7', 'clubs').now()).now();
		const round = RoundBuilder.create(teamA, teamB).withMoves(move, sameRankMove).now();

		expect(round.result).toEqual({ type: 'draw' });
	});

	test('Usa a regra de comparação recebida para decidir a equipe vencedora', () => {
		const ranking: CardRanking = {
			checkWhichOneIsLarger: (firstCard, secondCard) => (firstCard.suit === 'diamonds' ? firstCard : secondCard),
		};
		const diamondMove = MoveBuilder.create(player2, CardBuilder.create('4', 'diamonds').now()).now();
		const round = RoundBuilder.create(teamA, teamB, ranking).withMoves(move).now();

		expect(round.result).toBeUndefined();
		expect(round.playCard(diamondMove).result).toEqual({ type: 'win', teamId: teamB.id.value });
	});

	test('Com vira sete de ouros, a equipe que joga os dois três vence a rodada', () => {
		const turnCard = CardBuilder.create('7', 'diamonds').now();
		const ranking = new PaulistaCardRanking(turnCard);
		const teammate = PlayerBuilder.create().now();
		const opponent = PlayerBuilder.create().now();
		const firstTeam = TeamBuilder.create(anaPlayer, teammate).now();
		const secondTeam = TeamBuilder.create(player2, opponent).now();
		const moves = [
			MoveBuilder.create(player2, CardBuilder.create('4', 'clubs').now()).now(),
			MoveBuilder.create(opponent, CardBuilder.create('5', 'clubs').now()).now(),
			MoveBuilder.create(anaPlayer, CardBuilder.create('3', 'hearts').now()).now(),
			MoveBuilder.create(teammate, CardBuilder.create('3', 'diamonds').now()).now(),
		];
		const round = RoundBuilder.create(firstTeam, secondTeam, ranking).withMoves(...moves).now();

		expect(round.result).toEqual({ type: 'win', teamId: firstTeam.id.value });
	});
});
