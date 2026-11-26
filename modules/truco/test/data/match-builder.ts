import type { Hand } from '@/hand';
import { Match } from '@/match';
import type { Team } from '@/team';

export default class MatchBuilder {
	private hands: readonly Hand[] = [];

	private constructor(
		private readonly teamA: Team,
		private readonly teamB: Team,
	) {}

	static create(teamA: Team, teamB: Team): MatchBuilder {
		return new MatchBuilder(teamA, teamB);
	}

	withHands(...hands: Hand[]): this {
		this.hands = hands;
		return this;
	}

	now(): Match {
		return this.hands.reduce((match, hand) => match.registerScore(hand), Match.initialize(this.teamA, this.teamB));
	}
}
