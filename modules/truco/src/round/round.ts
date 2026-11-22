import { Move } from '@/move';
import { Player } from '@/player';

export const ROUND_STATUS = {
	IN_PROGRESS: 'IN_PROGRESS',
	DRAW: 'DRAW',
	FINISHED: 'FINISHED',
} as const;

export type TRoundStatus = keyof typeof ROUND_STATUS;

export class Round {
	readonly status: TRoundStatus;
	private readonly _moves: Move[] = [];

	private constructor() {
		this.status = ROUND_STATUS.IN_PROGRESS;
	}

	static initialize(): Round {
		return new Round();
	}

	playCard(move: Move): void {
		if (this.moveContainsPlayer(move.player)) return;

		this._moves.push(move);
	}

	moveContainsPlayer(player: Player): boolean {
		return this._moves.some((move) => move.player.id.equals(player.id));
	}

	get moves(): readonly Move[] {
		return [...this._moves];
	}
}
