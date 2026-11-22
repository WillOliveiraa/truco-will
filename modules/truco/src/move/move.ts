import { Player } from '@/player';
import { Card } from '@/shared/vo/card';

export class Move {
	readonly player: Player;
	readonly card: Card;

	constructor(player: Player, card: Card) {
		this.player = player;
		this.card = card;
	}
}
