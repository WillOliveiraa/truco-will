import Errors from '@/shared/constants/errors';
import { Id } from '@/shared/vo';
import { describe, expect, test } from '@jest/globals';

describe('Ids', () => {
	test('Deve criar um novo id válido', () => {
		const id = Id.new;
		expect(id.value).toHaveLength(36);
		expect(id.new).toBeTruthy();
	});

	test('Deve lançar erro ao tentar criar um id inválido', () => {
		expect(() => new Id('123')).toThrowError(Errors.INVALID_ID);
	});

	test('Deve criar um novo id válido a partir de um id existente', () => {
		const valor = Id.new.value;
		const id = new Id(valor);
		expect(id.value).toHaveLength(36);
		expect(id.new).toBeFalsy();
	});

	test('Deve testar verdadeiro para ids iguais', () => {
		const id1 = Id.new;
		const id2 = new Id(id1.value);
		expect(id1.equals(id2)).toBe(true);
		expect(id1.notEquals(id2)).toBe(false);
	});

	test('Deve testar falso para ids diferentes', () => {
		const id1 = Id.new;
		const id2 = Id.new;
		expect(id1.equals(id2)).toBe(false);
		expect(id1.notEquals(id2)).toBe(true);
	});
});
