import { PlayerProps } from '@/player';
import { Id } from '../vo';

export default class PlayerBuilder {
	private constructor(private readonly props: PlayerProps) {}

	static create(id: string, name: string) {
		return new PlayerBuilder({
			id: id ?? Id.new,
			name: name,
		});
	}
}
