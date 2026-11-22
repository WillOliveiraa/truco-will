import ErrorValidation from '@/shared/error/erro-validation';
import Validator from '@/shared/utils/validator';
import { describe, expect, test } from '@jest/globals';

describe('Validador', () => {
	const code = 'VALOR_INVALIDO';

	test('Combina os erros e retorna nulo quando não há erros', () => {
		const error = ErrorValidation.new(code, null);
		expect(Validator.combine(null, error)).toEqual([error]);
		expect(Validator.combine(null)).toBeNull();
	});

	test('Rejeita valores ausentes e aceita valores definidos', () => {
		expect(Validator.notNull(null, code)).toMatchObject({ code, value: null });
		expect(Validator.notNull(undefined, code)).toMatchObject({ code, value: undefined });
		expect(Validator.notNull(0, code)).toBeNull();
	});

	test('Rejeita textos ausentes, vazios e compostos só por espaços', () => {
		for (const value of [null, undefined, '', '   ']) {
			expect(Validator.notEmpty(value, code)).toMatchObject({ code, value });
		}
		expect(Validator.notEmpty(' Ana ', code)).toBeNull();
	});

	test('Distingue limites máximos exclusivos e inclusivos', () => {
		expect(Validator.lengthLessThan('Ana', 4, code)).toBeNull();
		expect(Validator.lengthLessThan('Ana', 3, code)).toMatchObject({ code, extras: { max: 3 } });
		expect(Validator.lengthAtMost([1, 2], 2, code)).toBeNull();
		expect(Validator.lengthAtMost([1, 2], 1, code)).toMatchObject({ code, extras: { max: 1 } });
	});

	test('Distingue limites mínimos exclusivos e inclusivos', () => {
		expect(Validator.lengthGreaterThan('Ana', 2, code)).toBeNull();
		expect(Validator.lengthGreaterThan('Ana', 3, code)).toMatchObject({ code, extras: { min: 3 } });
		expect(Validator.lengthAtLeast([1, 2], 2, code)).toBeNull();
		expect(Validator.lengthAtLeast([1, 2], 3, code)).toMatchObject({ code, extras: { min: 3 } });
	});

	test('Valida o texto pela expressão regular informada', () => {
		expect(Validator.regex('Ana', /^[a-z]+$/i, code)).toBeNull();
		expect(Validator.regex('Ana7', /^[a-z]+$/i, code)).toMatchObject({ code, value: 'Ana7' });
	});
});
