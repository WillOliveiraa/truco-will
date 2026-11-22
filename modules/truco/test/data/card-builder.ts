import { MANILHAS_SUITS, PAULISTA_RANK_ORDER, type TRank, type TSuit } from '@/shared/constants';
import { Card, type ICardProps } from '@/shared/vo';

export default class CardBuilder {
	private constructor(private readonly props: ICardProps) {}

	static create(rank?: TRank, suit?: TSuit) {
		return new CardBuilder({
			rank: rank ?? this.randomRank(),
			suit: suit ?? this.randomSuit(),
		});
	}

	static randomRank(): TRank {
		const randomNumber = Math.floor(Math.random() * PAULISTA_RANK_ORDER.length);
		return PAULISTA_RANK_ORDER[randomNumber];
	}

	static randomSuit(): TSuit {
		const randomNumber = Math.floor(Math.random() * MANILHAS_SUITS.length);
		return MANILHAS_SUITS[randomNumber];
	}

	now(): Card {
		return new Card(this.props);
	}
}
