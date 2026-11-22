import Errors from '@/shared/constants/errors';
import { Nickname } from '@/shared/vo/nickname';
import { describe, expect, test } from '@jest/globals';

describe('Apelido (Nickname)', () => {
	test('Remove espaços das extremidades e formata as iniciais em pascalCase', () => {
		const nickname = new Nickname('  aNA sILVA  ', 3, 12);

		expect(nickname.value).toBe('aNA sILVA');
		expect(nickname.complete).toBe('aNA sILVA');
		expect(nickname.pascalCase).toBe('Ana Silva');
	});

	test('Aceita apelidos com tamanho igual aos limites mínimo e máximo', () => {
		expect(new Nickname(' Ana ', 3, 5).value).toBe('Ana');
		expect(new Nickname('Maria', 3, 5).value).toBe('Maria');
	});

	test.each<[string, string | null | undefined, string[]]>([
		['Composto só por espaços', '   ', [Errors.EMPTY_NICKNAME, Errors.NICKNAME_TOO_SHORT]],
		['Abaixo do tamanho mínimo', ' An ', [Errors.NICKNAME_TOO_SHORT]],
		['Acima do tamanho máximo', 'Marina', [Errors.NICKNAME_TOO_LONG]],
		['Com valor nulo', null, [Errors.EMPTY_NICKNAME, Errors.NICKNAME_TOO_SHORT]],
		['Com valor indefinido', undefined, [Errors.EMPTY_NICKNAME, Errors.NICKNAME_TOO_SHORT]],
	])('Rejeita um apelido %s', (_description, value, codes) => {
		let errors: unknown;
		try {
			// Simula uma chamada JavaScript, que pode passar valores fora da assinatura TypeScript.
			Reflect.construct(Nickname, [value, 3, 5]);
		} catch (error) {
			errors = error;
		}

		expect(errors).toEqual(codes.map((code) => expect.objectContaining({ code, value: value?.trim() ?? '' })));
	});
});
