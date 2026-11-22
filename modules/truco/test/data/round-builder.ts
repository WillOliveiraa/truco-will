import type { Move } from '@/move';
import { Round } from '@/round';

export default class RoundBuilder {
	private constructor(private moves: readonly Move[]) {}

	static create(): RoundBuilder {
		return new RoundBuilder([]);
	}

	withMoves(...moves: Move[]): this {
		this.moves = moves;
		return this;
	}

	now(): Round {
		return this.moves.reduce((round, move) => round.playCard(move), Round.initialize());
	}
}
