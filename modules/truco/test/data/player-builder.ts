import { IPlayerProps, Player } from '@/player';
import { Id } from '@/shared/vo';

import { faker } from '@faker-js/faker';

export default class PlayerBuilder {
	private constructor(private readonly props: IPlayerProps) {}

	static create(id?: string, nickname?: string): PlayerBuilder {
		return new PlayerBuilder({
			id: id ?? Id.new.value,
			nickname: nickname ?? faker.person.fullName(),
		});
	}

	withId(id: string): this {
		this.props.id = id;
		return this;
	}

	withoutId(): this {
		this.props.id = undefined;
		return this;
	}

	withNickname(nickname: string): this {
		this.props.nickname = nickname;
		return this;
	}

	withoutNickname(): this {
		this.props.nickname = undefined;
		return this;
	}

	now(): Player {
		return new Player(this.props);
	}
}
