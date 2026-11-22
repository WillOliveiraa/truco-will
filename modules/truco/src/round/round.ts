import { IMoveProps, Move } from '@/move';
import { Player } from '@/player';
import { Entity, EntityProps } from '@/shared/vo';

export const ROUND_STATUS = {
	IN_PROGRESS: 'IN_PROGRESS',
	DRAW: 'DRAW',
	FINISHED: 'FINISHED',
} as const;

export type TRoundStatus = keyof typeof ROUND_STATUS;

export const GAME_MODE = {
	'1_VS_1': '1_VS_1',
	'2_VS_2': '2_VS_2',
	'3_VS_3': '3_VS_3',
} as const;

export type TGameMode = keyof typeof GAME_MODE;

export interface IRoundProps extends EntityProps {
	gameMode?: TGameMode;
	moves?: IMoveProps[];
	status?: TRoundStatus;
}

export class Round extends Entity<Round, IRoundProps> {
	readonly gameMode: TGameMode;
	readonly status: TRoundStatus;
	readonly moves: readonly Move[];

	private constructor(props: IRoundProps) {
		super({
			...props,
			gameMode: GAME_MODE['2_VS_2'],
			moves: props.moves ?? [],
			status: props.status ?? ROUND_STATUS.IN_PROGRESS,
		});
		this.gameMode = this.props.gameMode!;
		this.moves = Object.freeze(this.props.moves!.map((move) => new Move(move)));
		this.status = this.props.status!;
	}

	static initialize(): Round {
		return new Round({ gameMode: GAME_MODE['2_VS_2'] });
	}

	playCard(move: Move): Round {
		if (!this.isProgressStatus || this.moveContainsPlayer(move.player)) return this;

		const moves = [...this.moves.map((registeredMove) => registeredMove.props), move.props];
		const status = moves.length === 4 ? ROUND_STATUS.FINISHED : ROUND_STATUS.IN_PROGRESS;
		return this.clone({ moves, status });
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

	// get moves(): readonly Move[] {
	// 	return [...this._moves];
	// }

	// get isDrawStatus() {
	// 	return this.status === ROUND_STATUS.DRAW;
	// }

	get isFinishedStatus() {
		return this.status === ROUND_STATUS.FINISHED;
	}
}
