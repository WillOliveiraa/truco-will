import { Card } from '@/card';
import { MANILHAS_SUITS, PAULISTA_RANK_ORDER } from '@/shared/constants';
import Errors from '@/shared/constants/errors';
import ErrorValidation from '@/shared/error/erro-validation';

const CARDS_PER_PLAYER = 3;
const SUPPORTED_PLAYER_COUNTS = new Set([2, 4, 6]);

export class Deck {
	private constructor(readonly cards: readonly Card[]) {}

	static createPaulista(): Deck {
		const cards = PAULISTA_RANK_ORDER.flatMap((rank) => MANILHAS_SUITS.map((suit) => new Card({ rank, suit })));

		return new Deck(Object.freeze(cards));
	}

	shuffle(random: () => number = Math.random): Deck {
		const cards = [...this.cards];

		for (let index = cards.length - 1; index > 0; index--) {
			const sample = random();
			const isValidSample = sample >= 0 && sample < 1;
			if (!isValidSample) ErrorValidation.throw(Errors.INVALID_SHUFFLE_SAMPLE, sample);

			const swapIndex = Math.floor(sample * (index + 1));
			[cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]];
		}

		return new Deck(Object.freeze(cards));
	}

	dealCards(playersInTurnOrder: readonly string[]) {
		const playerCount = playersInTurnOrder.length;
		const hasSupportedPlayerCount = SUPPORTED_PLAYER_COUNTS.has(playerCount);
		const hasDistinctPlayers = new Set(playersInTurnOrder).size === playerCount;
		if (!hasSupportedPlayerCount || !hasDistinctPlayers) ErrorValidation.throw(Errors.INVALID_HAND_DEAL);

		const players = playersInTurnOrder.map((playerId, index) => {
			const cards = Array.from({ length: CARDS_PER_PLAYER }, (_, pass) => this.cards[pass * playerCount + index]);
			return Object.freeze({ playerId, cards: Object.freeze(cards) });
		});
		const turnCardIndex = playerCount * CARDS_PER_PLAYER;

		return Object.freeze({
			players: Object.freeze(players),
			turnCard: this.cards[turnCardIndex],
			remainingCards: Object.freeze(this.cards.slice(turnCardIndex + 1)),
		});
	}
}
