import type { TRank, TSuit } from '@/shared/constants/constants';
import { Entity, type EntityProps } from '@/shared/vo/entity';

export interface ICardProps extends EntityProps {
	rank?: TRank;
	suit?: TSuit;
}

export class Card extends Entity<Card, ICardProps> {
	readonly rank: TRank;
	readonly suit: TSuit;

	constructor(props: ICardProps) {
		super(props);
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
