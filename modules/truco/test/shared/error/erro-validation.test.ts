import Errors from '@/shared/constants/errors';
import ErrorValidation from '@/shared/error/erro-validation';
import { describe, expect, test } from '@jest/globals';

describe('Validação de erros', () => {
	test('Deve lançar um erro', () => {
		expect(() => ErrorValidation.throw('Erro', 'Valor')).toThrowError('Erro');
	});

	test('Deve criar um erro com código, valor e extras', () => {
		const erro = new ErrorValidation({
			code: Errors.INVALID_ID,
			value: 'ASDAWEAD',
			extras: { min: 6 },
		});
		expect(erro.code).toBe(Errors.INVALID_ID);
		expect(erro.value).toBe('ASDAWEAD');
		expect(erro.extras.min).toEqual(6);
	});

	test('Deve criar um erro sem código', () => {
		const e1 = ErrorValidation.new();
		const e2 = new ErrorValidation();
		expect(e1.code).toBe(Errors.UNKNOWN);
		expect(e2.code).toBe(Errors.UNKNOWN);
	});
});
