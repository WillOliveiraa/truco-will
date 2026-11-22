import type { TRank, TSuit } from '@/shared/constants/constants';

export interface TCardProps {
	rank?: TRank;
	suit?: TSuit;
}

export class Card {
	readonly rank: TRank;
	readonly suit: TSuit;

	constructor(props: TCardProps) {
		this.rank = props.rank!;
		this.suit = props.suit!;
	}

	equals(other: Card): boolean {
		return this.rank === other.rank && this.suit === other.suit;
	}

	notEquals(other: Card): boolean {
		return !this.equals(other);
	}
}
