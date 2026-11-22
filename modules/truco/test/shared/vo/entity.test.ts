import { Id } from '@/shared/vo';
import { Entity, EntityProps } from '@/shared/vo/entity';
import { describe, expect, test } from '@jest/globals';

interface EntityTesteProps extends EntityProps {
	nome?: string;
	idade?: number;
}

class EntityTeste extends Entity<EntityTeste, EntityTesteProps> {
	constructor(props: EntityTesteProps) {
		super(props);
	}
}

describe('Entidade', () => {
	const id = Id.new.value;

	test('Deve calcular igualdade para true quando as entidades possuem o mesmo id', () => {
		const entidade1 = new EntityTeste({ id });
		const entidade2 = new EntityTeste({ id });
		expect(entidade1.equals(entidade2)).toBeTruthy();
	});

	test('Deve calcular igualdade para false quando as entidades possuem ids diferentes', () => {
		const id2 = Id.new.value;
		const entidade1 = new EntityTeste({ id: id });
		const entidade2 = new EntityTeste({ id: id2 });
		expect(entidade1.equals(entidade2)).toBe(false);
		expect(entidade1.notEquals(entidade2)).toBe(true);
	});

	test('Deve clonar uma entidade', () => {
		const entidade = new EntityTeste({
			id,
			nome: 'Fulaninho',
			idade: 20,
		});
		const clone = entidade.clone({ idade: 30 });

		expect(clone.id.value).toBe(entidade.id.value);
		expect(clone.props.nome).toBe(entidade.props.nome);
		expect(clone.props.idade).toBe(30);
	});
});
