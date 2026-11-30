import { Card } from '@/card';
import { MANILHAS_SUITS, PAULISTA_RANK_ORDER } from '@/shared/constants';

export class Deck {
	private constructor(readonly cards: readonly Card[]) {}

	static createPaulista(): Deck {
		const cards = PAULISTA_RANK_ORDER.flatMap((rank) => MANILHAS_SUITS.map((suit) => new Card({ rank, suit })));

		return new Deck(Object.freeze(cards));
	}
}
