import { Card, ICardProps } from '@/card/card';
import { IPlayerProps, Player } from '@/player';
import { Entity, EntityProps } from '@/shared/vo/entity';

export interface IMoveProps extends EntityProps {
	player?: IPlayerProps;
	card?: ICardProps;
}

export class Move extends Entity<Move, IMoveProps> {
	readonly player: Player;
	readonly card: Card;

	constructor(props: IMoveProps) {
		super(props);
		this.player = new Player(props.player!);
		this.card = new Card(props.card!);
	}
}
