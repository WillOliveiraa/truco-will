import { Card } from '@/card/card';
import type { CardRanking } from '@/shared/card-ranking';
import { MANILHAS_SUITS, PAULISTA_RANK_ORDER } from '@/shared/constants/constants';
import Errors from '@/shared/constants/errors';
import ErrorValidation from '@/shared/error/erro-validation';

export class PaulistaCardRanking implements CardRanking {
	readonly turnCard: Card;

	constructor(turnCard: Card) {
		if (!turnCard) ErrorValidation.throw(Errors.REQUIRED_TURN_CARD);
		this.turnCard = turnCard;
	}

	checkIsManilha(card: Card): boolean {
		const manilhaRank = this.manilhaRank;

		return card.rank === manilhaRank.rank;
	}

	checkWhichOneIsLarger(firstCard: Card, secondCard: Card): Card | null {
		const firstIsManilha = this.checkIsManilha(firstCard);
		const secondIsManilha = this.checkIsManilha(secondCard);

		if (firstIsManilha !== secondIsManilha) {
			return firstIsManilha ? firstCard : secondCard;
		}

		if (firstCard.rank === secondCard.rank) {
			return firstIsManilha ? this.compareBySuit(firstCard, secondCard) : null;
		}

		const firstRankIndex = PAULISTA_RANK_ORDER.indexOf(firstCard.rank);
		const secondRankIndex = PAULISTA_RANK_ORDER.indexOf(secondCard.rank);

		return firstRankIndex > secondRankIndex ? firstCard : secondCard;
	}

	private compareBySuit(firstCard: Card, secondCard: Card): Card {
		const firstSuitIndex = MANILHAS_SUITS.indexOf(firstCard.suit);
		const secondSuitIndex = MANILHAS_SUITS.indexOf(secondCard.suit);

		return firstSuitIndex < secondSuitIndex ? firstCard : secondCard;
	}

	get turnCardRank(): string {
		return this.turnCard.rank;
	}

	get turnCardSuit(): string {
		return this.turnCard.suit;
	}

	get manilhaRank(): Card {
		const turnCardIndex = PAULISTA_RANK_ORDER.indexOf(this.turnCard.rank);
		const manilhaIndex = (turnCardIndex + 1) % PAULISTA_RANK_ORDER.length;
		return new Card({ rank: PAULISTA_RANK_ORDER[manilhaIndex], suit: this.turnCard.suit });
	}
}
