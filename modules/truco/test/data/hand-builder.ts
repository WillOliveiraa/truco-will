import { Hand } from '@/hand';
import type { Round } from '@/round';
import type { Team } from '@/team';

export default class HandBuilder {
	private rounds: readonly Round[] = [];

	private constructor(
		private readonly teamA: Team,
		private readonly teamB: Team,
		private handScore?: number,
	) {}

	static create(teamA: Team, teamB: Team, handScore?: number): HandBuilder {
		return new HandBuilder(teamA, teamB, handScore);
	}

	withRounds(...rounds: Round[]): this {
		this.rounds = rounds;
		return this;
	}

	withHandScore(score: number): this {
		this.handScore = score;
		return this;
	}

	now(): Hand {
		const hand = Hand.initialize(this.teamA, this.teamB, this.handScore);
		return this.rounds.reduce((currentHand, round) => currentHand.registerRound(round), hand);
	}
}
