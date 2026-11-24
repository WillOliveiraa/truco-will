import { IMoveProps, Move } from '@/move';
import { Player } from '@/player';
import type { CardRanking } from '@/shared/card-ranking';
import type { TResultType } from '@/shared/constants';
import Errors from '@/shared/constants/errors';
import ErrorValidation from '@/shared/error/erro-validation';
import { Entity, EntityProps } from '@/shared/vo';
import { Team, type ITeamProps } from '@/team';

export const ROUND_STATUS = {
	IN_PROGRESS: 'IN_PROGRESS',
	DRAW: 'DRAW',
	FINISHED: 'FINISHED',
} as const;

export type TRoundStatus = keyof typeof ROUND_STATUS;

export type RoundResult = {
	type: TResultType;
	teamId?: string;
};

export interface IRoundProps extends EntityProps {
	teamA: ITeamProps;
	teamB: ITeamProps;
	moves?: IMoveProps[];
	status?: TRoundStatus;
	result?: RoundResult;
}

export class Round extends Entity<Round, IRoundProps> {
	readonly status: TRoundStatus;
	readonly moves: readonly Move[];
	readonly teamA: Team;
	readonly teamB: Team;
	private readonly participantIds: ReadonlySet<string>;
	readonly result: RoundResult | undefined;

	private constructor(
		props: IRoundProps,
		private readonly cardRanking: CardRanking,
	) {
		super({
			...props,
			moves: props.moves ?? [],
			status: props.status ?? ROUND_STATUS.IN_PROGRESS,
		});
		this.moves = Object.freeze(this.props.moves!.map((move) => new Move(move)));
		this.status = this.props.status!;
		this.teamA = new Team(this.props.teamA);
		this.teamB = new Team(this.props.teamB);
		this.result = this.props.result;

		const playersPerTeam = this.teamA.playerIds.length;
		const playerIds = [...this.teamA.playerIds, ...this.teamB.playerIds];
		this.participantIds = new Set(playerIds.map((id) => id.value));

		const isSameTeam = this.teamA.id.equals(this.teamB.id);
		const hasUnbalancedTeams = playersPerTeam !== this.teamB.playerIds.length;
		const exceedsTeamSizeLimit = playersPerTeam > 3;
		const hasDuplicatePlayers = this.participantIds.size !== playerIds.length;

		if (isSameTeam || hasUnbalancedTeams || exceedsTeamSizeLimit || hasDuplicatePlayers) {
			ErrorValidation.throw(Errors.INVALID_ROUND_TEAMS);
		}
	}

	static initialize(teamA: Team, teamB: Team, cardRanking: CardRanking): Round {
		return new Round({ teamA: teamA.props, teamB: teamB.props }, cardRanking);
	}

	override clone(props: IRoundProps): Round {
		return super.clone(props, this.cardRanking);
	}

	playCard(move: Move): Round {
		const isRoundInProgress = this.isProgressStatus;
		const isPlayerRegistered = this.participantIds.has(move.player.id.value);
		const hasPlayerAlreadyPlayed = this.moveContainsPlayer(move.player);

		if (!isRoundInProgress || !isPlayerRegistered || hasPlayerAlreadyPlayed) {
			return this;
		}

		const moves = [...this.moves, move];
		const haveAllPlayersPlayed = moves.length === this.participantIds.size;
		const status = haveAllPlayersPlayed ? ROUND_STATUS.FINISHED : ROUND_STATUS.IN_PROGRESS;

		const result = haveAllPlayersPlayed ? this.resolveResult(moves) : undefined;
		return this.clone({ ...this.props, moves: moves.map((playedMove) => playedMove.props), status, result });
	}

	private resolveResult(moves: readonly Move[]): RoundResult {
		const firstMove = moves[0];
		const remainingMoves = moves.slice(1);

		let strongestMove = firstMove;
		let strongestTeam = this.teamOf(firstMove.player);
		let hasTieBetweenTeams = false;

		for (const move of remainingMoves) {
			const winningCard = this.cardRanking.checkWhichOneIsLarger(strongestMove.card, move.card);
			const team = this.teamOf(move.player);

			if (winningCard === move.card) {
				strongestMove = move;
				strongestTeam = team;
				hasTieBetweenTeams = false;
			} else if (winningCard === null && team !== strongestTeam) {
				hasTieBetweenTeams = true;
			}
		}

		return hasTieBetweenTeams ? { type: 'draw' } : { type: 'win', teamId: strongestTeam.id.value };
	}

	moveContainsPlayer(player: Player): boolean {
		return this.moves.some((move) => move.player.id.equals(player.id));
	}

	private teamOf(player: Player): Team {
		const belongsToTeamA = this.teamA.playerIds.some((id) => id.equals(player.id));
		return belongsToTeamA ? this.teamA : this.teamB;
	}

	get isProgressStatus() {
		return this.status === ROUND_STATUS.IN_PROGRESS;
	}

	get isFinishedStatus() {
		return this.status === ROUND_STATUS.FINISHED;
	}

	// get isDrawStatus() {
	// 	return this.status === ROUND_STATUS.DRAW;
	// }
}
