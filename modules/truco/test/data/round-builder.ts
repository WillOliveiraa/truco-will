import type { Move } from '@/move';
import { Round } from '@/round';
import type { CardRanking } from '@/shared/card-ranking';
import { PaulistaCardRanking } from '@/shared/paulista-card-ranking';
import type { Team } from '@/team';
import CardBuilder from '@/test/data/card-builder';

export default class RoundBuilder {
	private moves: readonly Move[] = [];

	private constructor(
		private readonly teamA: Team,
		private readonly teamB: Team,
		private readonly cardRanking: CardRanking,
	) {}

	static create(
		teamA: Team,
		teamB: Team,
		cardRanking: CardRanking = new PaulistaCardRanking(CardBuilder.create('7', 'diamonds').now()),
	): RoundBuilder {
		return new RoundBuilder(teamA, teamB, cardRanking);
	}

	withMoves(...moves: Move[]): this {
		this.moves = moves;
		return this;
	}

	now(): Round {
		return this.moves.reduce(
			(round, move) => round.playCard(move),
			Round.initialize(this.teamA, this.teamB, this.cardRanking),
		);
	}
}
