import { Id } from '@/shared/vo/id';

export interface PlayerProps {
	id?: string;
	name?: string;
}

export class Player {
	readonly id: Id;

	constructor(props: PlayerProps) {
		this.id = new Id(props.id);
	}
}
