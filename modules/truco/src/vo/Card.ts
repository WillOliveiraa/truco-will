// Ordem das cartas comuns no Truco Paulista, da mais fraca à mais forte.
export const PAULISTA_RANK_ORDER = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'] as const;

export type Rank = (typeof PAULISTA_RANK_ORDER)[number];

// Naipes em português (Brasil): clubs = paus, hearts = copas,
// spades = espadas, diamonds = ouros.
export type Suit = 'clubs' | 'hearts' | 'spades' | 'diamonds';

export default class Card {
	constructor(
		readonly rank: Rank,
		readonly suit: Suit,
	) {}

	equals(other: Card): boolean {
		return this.rank === other.rank && this.suit === other.suit;
	}
}
