import { Id } from './id';

export interface EntityProps {
	id?: string;
}

export abstract class Entity<Tipo, Props extends EntityProps> {
	readonly id: Id;
	readonly props: Props;

	constructor(props: Props) {
		this.id = new Id(props.id);
		this.props = { ...props, id: this.id.value };
	}

	equals(Entity: Entity<Tipo, Props>): boolean {
		return this.id.equals(Entity.id);
	}

	notEquals(Entity: Entity<Tipo, Props>): boolean {
		return this.id.notEquals(Entity.id);
	}

	clone(newProps: Props, ...args: any[]): Tipo {
		return new (this.constructor as any)(
			{
				...this.props,
				...newProps,
			},
			...args,
		);
	}
}
