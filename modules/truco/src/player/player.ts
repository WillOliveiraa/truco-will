import { Id } from '@/shared/vo/id';
import { Nickname } from '@/shared/vo/nickname';

export interface PlayerProps {
	id?: string;
	nickname?: string;
}

export class Player {
	readonly id: Id;
	readonly nickname: Nickname;

	constructor(props: PlayerProps) {
		this.id = new Id(props.id);
		this.nickname = new Nickname(props.nickname!, 3, 60);
	}
}
