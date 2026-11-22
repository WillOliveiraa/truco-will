import type { Move } from '@/move';
import { Round } from '@/round';
import type { Team } from '@/team';

export default class RoundBuilder {
	private moves: readonly Move[] = [];

	private constructor(
		private readonly teamA: Team,
		private readonly teamB: Team,
	) {}

	static create(teamA: Team, teamB: Team): RoundBuilder {
		return new RoundBuilder(teamA, teamB);
	}

	withMoves(...moves: Move[]): this {
		this.moves = moves;
		return this;
	}

	now(): Round {
		return this.moves.reduce((round, move) => round.playCard(move), Round.initialize(this.teamA, this.teamB));
	}
}
