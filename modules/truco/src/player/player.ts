import { Entity, EntityProps } from '@/shared/vo';
import { Nickname } from '@/shared/vo/nickname';

export interface IPlayerProps extends EntityProps {
	id?: string;
	nickname?: string;
}

export class Player extends Entity<Player, IPlayerProps> {
	readonly nickname: Nickname;

	constructor(props: IPlayerProps) {
		super(props);
		this.nickname = new Nickname(props.nickname!, 3, 60);
	}
}
