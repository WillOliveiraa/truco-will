import { Card } from '@/index';
import { IMoveProps, Move } from '@/move';
import { Player } from '@/player';

export default class MoveBuilder {
	private constructor(private readonly props: IMoveProps) {}

	static create(player: Player, card: Card): MoveBuilder {
		return new MoveBuilder({
			player: player.props,
			card: card.props,
		});
	}

	now(): Move {
		return new Move(this.props);
	}
}
