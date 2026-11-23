import { Hand } from '@/hand';
import type { Round } from '@/round';
import type { Team } from '@/team';

export default class HandBuilder {
	private rounds: readonly Round[] = [];

	private constructor(
		private readonly teamA: Team,
		private readonly teamB: Team,
	) {}

	static create(teamA: Team, teamB: Team): HandBuilder {
		return new HandBuilder(teamA, teamB);
	}

	withRounds(...rounds: Round[]): this {
		this.rounds = rounds;
		return this;
	}

	now(): Hand {
		return this.rounds.reduce((hand, round) => hand.registerRound(round), Hand.initialize(this.teamA, this.teamB));
	}
}
