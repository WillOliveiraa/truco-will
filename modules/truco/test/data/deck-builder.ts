import { Deck } from '@/deck';

export default class DeckBuilder {
	private constructor(private random?: () => number) {}

	static create(): DeckBuilder {
		return new DeckBuilder();
	}

	withShuffle(random: () => number = Math.random): this {
		this.random = random;
		return this;
	}

	now(): Deck {
		const deck = Deck.createPaulista();
		return this.random ? deck.shuffle(this.random) : deck;
	}
}
