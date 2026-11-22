import { IMoveProps, Move } from '@/move';
import { Player } from '@/player';
import { Entity, EntityProps } from '@/shared/vo';
import Errors from '@/shared/constants/errors';
import ErrorValidation from '@/shared/error/erro-validation';
import { Team, type ITeamProps } from '@/team';

export const ROUND_STATUS = {
	IN_PROGRESS: 'IN_PROGRESS',
	DRAW: 'DRAW',
	FINISHED: 'FINISHED',
} as const;

export type TRoundStatus = keyof typeof ROUND_STATUS;

// export const GAME_MODE = {
// 	'1_VS_1': '1_VS_1',
// 	'2_VS_2': '2_VS_2',
// 	'3_VS_3': '3_VS_3',
// } as const;

// export type TGameMode = keyof typeof GAME_MODE;

export interface IRoundProps extends EntityProps {
	// gameMode?: TGameMode;
	teamA: ITeamProps;
	teamB: ITeamProps;
	moves?: IMoveProps[];
	status?: TRoundStatus;
}

export class Round extends Entity<Round, IRoundProps> {
	// readonly gameMode: TGameMode;
	readonly status: TRoundStatus;
	readonly moves: readonly Move[];
	readonly teamA: Team;
	readonly teamB: Team;
	private readonly participantIds: ReadonlySet<string>;

	private constructor(props: IRoundProps) {
		super({
			...props,
			// gameMode: GAME_MODE['2_VS_2'],
			moves: props.moves ?? [],
			status: props.status ?? ROUND_STATUS.IN_PROGRESS,
		});
		// this.gameMode = this.props.gameMode!;
		this.moves = Object.freeze(this.props.moves!.map((move) => new Move(move)));
		this.status = this.props.status!;
		this.teamA = new Team(this.props.teamA);
		this.teamB = new Team(this.props.teamB);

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

	static initialize(teamA: Team, teamB: Team): Round {
		return new Round({ teamA: teamA.props, teamB: teamB.props });
	}

	playCard(move: Move): Round {
		const isRoundInProgress = this.isProgressStatus;
		const isPlayerRegistered = this.participantIds.has(move.player.id.value);
		const hasPlayerAlreadyPlayed = this.moveContainsPlayer(move.player);

		if (!isRoundInProgress || !isPlayerRegistered || hasPlayerAlreadyPlayed) {
			return this;
		}

		const moves = [...this.moves.map((registeredMove) => registeredMove.props), move.props];
		const haveAllPlayersPlayed = moves.length === this.participantIds.size;
		const status = haveAllPlayersPlayed ? ROUND_STATUS.FINISHED : ROUND_STATUS.IN_PROGRESS;
		return this.clone({ teamA: this.teamA.props, teamB: this.teamB.props, moves, status });
	}

	moveContainsPlayer(player: Player): boolean {
		return this.moves.some((move) => move.player.id.equals(player.id));
	}

	// updateStatus(status: TRoundStatus): Round {
	// 	return this.clone({ status });
	// }

	get isProgressStatus() {
		return this.status === ROUND_STATUS.IN_PROGRESS;
	}

	get isFinishedStatus() {
		return this.status === ROUND_STATUS.FINISHED;
	}

	// get moves(): readonly Move[] {
	// 	return [...this._moves];
	// }

	// get isDrawStatus() {
	// 	return this.status === ROUND_STATUS.DRAW;
	// }
}
