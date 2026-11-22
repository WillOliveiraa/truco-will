import type { Card } from '@/card';

export interface CardRanking {
	/** Returns the winning input card by reference, or null when the cards tie. */
	checkWhichOneIsLarger(firstCard: Card, secondCard: Card): Card | null;
}
