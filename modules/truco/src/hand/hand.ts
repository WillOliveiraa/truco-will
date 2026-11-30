import type { Card } from '@/card';
import type { Move } from '@/move';
import { Round } from '@/round';
import type { CardRanking } from '@/shared/card-ranking';
import type { TResultType } from '@/shared/constants';
import Errors from '@/shared/constants/errors';
import ErrorValidation from '@/shared/error/erro-validation';
import { Entity, type EntityProps } from '@/shared/vo/entity';
import { Team, type ITeamProps } from '@/team';

export const HAND_STATUS = {
	IN_PROGRESS: 'IN_PROGRESS',
	FINISHED: 'FINISHED',
} as const;

export type THandStatus = keyof typeof HAND_STATUS;

export const TRUCO_REQUEST_STATUS = {
	PENDING: 'PENDING',
	FINISHED: 'FINISHED',
} as const;

export type TTrucoRequestStatus = keyof typeof TRUCO_REQUEST_STATUS;

type TTrucoRequest = {
	readonly teamId: string;
	readonly status: TTrucoRequestStatus;
	readonly score: number;
};

const INITIAL_HAND_SCORE = 1;
const TRUCO_SCORE = 3;
const NEXT_TRUCO_SCORE: Readonly<Partial<Record<number, number>>> = {
	[TRUCO_SCORE]: 6,
	6: 9,
	9: 12,
};

type TResult = {
	readonly type: TResultType;
	readonly teamId?: string;
};

export interface PlayerCards {
	readonly playerId: string;
	readonly cards: readonly Card[];
}

interface HandPlay {
	readonly players: readonly PlayerCards[];
	readonly round: Round;
	readonly ranking: CardRanking;
}

export interface IHandProps extends EntityProps {
	teamA: ITeamProps;
	teamB: ITeamProps;
	rounds?: readonly Round[];
	handScore?: number;
	result?: TResult;
	trucoRequest?: TTrucoRequest;
	play?: HandPlay;
}

export class Hand extends Entity<Hand, IHandProps> {
	readonly rounds: readonly Round[];
	readonly teamA: Team;
	readonly teamB: Team;
	readonly handScore: number;
	readonly trucoRequest?: TTrucoRequest;

	private constructor(props: IHandProps) {
		const rounds = Object.freeze([...(props.rounds ?? [])]);
		const handScore = props.handScore ?? INITIAL_HAND_SCORE;
		super({ ...props, rounds, handScore });
		this.rounds = rounds;
		this.teamA = new Team(this.props.teamA);
		this.teamB = new Team(this.props.teamB);
		this.handScore = handScore;
		this.trucoRequest = props.trucoRequest;
	}

	static initialize(teamA: Team, teamB: Team, handScore?: number): Hand {
		return new Hand({ teamA: teamA.props, teamB: teamB.props, handScore });
	}

	static initializeWithCards(
		teamA: Team,
		teamB: Team,
		ranking: CardRanking,
		playersInTurnOrder: readonly PlayerCards[],
	): Hand {
		const round = Round.initialize(teamA, teamB, ranking);
		const participantIds = [...teamA.playerIds, ...teamB.playerIds];
		const playerIds = new Set(playersInTurnOrder.map(({ playerId }) => playerId));
		const cards = playersInTurnOrder.flatMap((player) => player.cards);
		const hasEveryPlayerOnce =
			playersInTurnOrder.length === participantIds.length && participantIds.every((id) => playerIds.has(id.value));
		const hasUniqueCards =
			new Set(cards.map(({ rank, suit }) => `${rank}:${suit}`)).size === cards.length &&
			new Set(cards.map(({ id }) => id.value)).size === cards.length;
		if (!hasEveryPlayerOnce || !hasUniqueCards) ErrorValidation.throw(Errors.INVALID_HAND_DEAL);

		const players = Object.freeze(
			playersInTurnOrder.map(({ playerId, cards }) => Object.freeze({ playerId, cards: Object.freeze([...cards]) })),
		);
		const play = Object.freeze({ players, round, ranking });
		return new Hand({ teamA: teamA.props, teamB: teamB.props, play });
	}

	get currentRound(): Round | undefined {
		return this.isFinished ? undefined : this.props.play?.round;
	}

	get nextPlayerId(): string | undefined {
		const play = this.props.play;
		return play && !this.isFinished ? play.players[play.round.moves.length].playerId : undefined;
	}

	availableCardsFor(playerId: string): readonly Card[] {
		return this.props.play?.players.find((player) => player.playerId === playerId)?.cards ?? [];
	}

	playCard(move: Move): Hand {
		const play = this.props.play;
		const playerId = move.player.id.value;
		if (!play || this.hasPendingTruco || this.nextPlayerId !== playerId) return this;

		const availableCards = this.availableCardsFor(playerId);
		const ownsCard = availableCards.some((card) => card.id.equals(move.card.id) && card.equals(move.card));
		if (!ownsCard) return this;

		const round = play.round.playCard(move);
		if (round === play.round) return this;

		const remainingCards = Object.freeze(availableCards.filter((card) => !card.id.equals(move.card.id)));
		const players = Object.freeze(
			play.players.map((player) =>
				player.playerId === playerId ? Object.freeze({ playerId, cards: remainingCards }) : player,
			),
		);
		const updatedPlay = Object.freeze({ ...play, players, round });
		if (!round.isFinishedStatus) return this.clone({ ...this.props, play: updatedPlay });

		return this.recordRound(round, updatedPlay);
	}

	registerRound(round: Round): Hand {
		const hasSameTeams = round.teamA.equals(this.teamA) && round.teamB.equals(this.teamB);
		const isRoundFinished = round.isFinishedStatus;
		const isRoundAlreadyRegistered = this.rounds.some((registeredRound) => registeredRound.equals(round));
		const canRegisterRound =
			!this.props.play &&
			!this.isFinished &&
			!this.hasPendingTruco &&
			isRoundFinished &&
			hasSameTeams &&
			!isRoundAlreadyRegistered;

		if (!canRegisterRound) return this;

		return this.recordRound(round);
	}

	private recordRound(round: Round, play?: HandPlay): Hand {
		const rounds = [...this.rounds, round];
		const result = this.resolveResult(round);
		const nextPlay =
			play && !result
				? Object.freeze({ ...play, round: Round.initialize(this.teamA, this.teamB, play.ranking) })
				: play;
		return this.clone({ ...this.props, rounds, result, play: nextPlay });
	}

	private get hasPendingTruco(): boolean {
		return this.trucoRequest?.status === TRUCO_REQUEST_STATUS.PENDING;
	}

	private resolveResult(round: Round): IHandProps['result'] {
		const [firstRound, secondRound] = this.rounds;
		const firstResult = firstRound?.result;
		const currentResult = round.result;
		const isSecondRound = this.rounds.length === 1;
		const isThirdRound = this.rounds.length === 2;
		const firstRoundWasDraw = firstResult?.type === 'draw';
		const firstTwoRoundsWereDraws = firstRoundWasDraw && secondRound?.result?.type === 'draw';
		const currentRoundIsDraw = currentResult?.type === 'draw';

		if (currentRoundIsDraw) {
			const allThreeRoundsWereDraws = isThirdRound && firstTwoRoundsWereDraws;
			if (allThreeRoundsWereDraws) return { type: 'draw' };

			const firstWinnerId = firstResult?.type === 'win' ? firstResult.teamId : undefined;
			const canDecideHandOnDraw = isSecondRound || isThirdRound;
			if (canDecideHandOnDraw && firstWinnerId) return { type: 'win', teamId: firstWinnerId };

			return undefined;
		}

		const winnerId = currentResult?.type === 'win' ? currentResult.teamId : undefined;
		if (!winnerId) return undefined;

		const wonAfterDraws = (isSecondRound && firstRoundWasDraw) || (isThirdRound && firstTwoRoundsWereDraws);
		const hasPreviousWin = this.rounds.some(({ result }) => result?.type === 'win' && result.teamId === winnerId);
		const hasWonHand = wonAfterDraws || hasPreviousWin;

		return hasWonHand ? { type: 'win', teamId: winnerId } : undefined;
	}

	requestTruco(teamId: string): Hand {
		const canRequestTruco =
			!this.isFinished && this.handScore === INITIAL_HAND_SCORE && !this.trucoRequest && this.hasTeam(teamId);

		if (!canRequestTruco) return this;

		const trucoRequest = Object.freeze({ teamId, status: TRUCO_REQUEST_STATUS.PENDING, score: TRUCO_SCORE });

		return this.clone({ ...this.props, trucoRequest });
	}

	acceptTruco(teamId: string): Hand {
		const request = this.getPendingTrucoFor(teamId);
		if (!request) return this;

		const trucoRequest = Object.freeze({ ...request, status: TRUCO_REQUEST_STATUS.FINISHED });

		return this.clone({ ...this.props, handScore: request.score, trucoRequest });
	}

	increaseTruco(teamId: string): Hand {
		const previousRequest = this.trucoRequest;
		if (!previousRequest) return this;

		const isOpposingTeam = this.hasTeam(teamId) && teamId !== previousRequest.teamId;
		const nextScore = NEXT_TRUCO_SCORE[previousRequest.score];
		const canRaiseTruco = !this.isFinished && isOpposingTeam && nextScore !== undefined;
		if (!canRaiseTruco) return this;

		// Retrucar aceita a aposta anterior e deixa o novo valor pendente.
		const trucoRequest = Object.freeze({ teamId, status: TRUCO_REQUEST_STATUS.PENDING, score: nextScore });
		return this.clone({ ...this.props, handScore: previousRequest.score, trucoRequest });
	}

	declineTruco(teamId: string): Hand {
		const request = this.getPendingTrucoFor(teamId);
		if (!request) return this;

		const result: TResult = { type: 'win', teamId: request.teamId };
		return this.clone({ ...this.props, result, trucoRequest: undefined });
	}

	private getPendingTrucoFor(teamId: string): TTrucoRequest | undefined {
		const request = this.trucoRequest;
		const isRequestPending = request?.status === TRUCO_REQUEST_STATUS.PENDING;
		const isOpposingTeam = this.hasTeam(teamId) && teamId !== request?.teamId;
		return !this.isFinished && isRequestPending && isOpposingTeam ? request : undefined;
	}

	private hasTeam(teamId: string): boolean {
		return teamId === this.teamA.id.value || teamId === this.teamB.id.value;
	}

	get result(): IHandProps['result'] {
		return this.props.result;
	}

	get isFinished(): boolean {
		return this.result !== undefined;
	}
}
