import type { TRank, TSuit } from '@/shared/constants/constants';

export class Card {
	constructor(
		readonly rank: TRank,
		readonly suit: TSuit,
	) {}

	equals(other: Card): boolean {
		return this.rank === other.rank && this.suit === other.suit;
	}

	notEquals(other: Card): boolean {
		return !this.equals(other);
	}
}
