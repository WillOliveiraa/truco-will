import ErrorValidation from '@/shared/error/erro-validation';

export default class Validator {
	static combine(...errors: (ErrorValidation | null)[]): ErrorValidation[] | null {
		const validationErrors = errors.filter((error): error is ErrorValidation => error !== null);
		return validationErrors.length > 0 ? validationErrors : null;
	}

	static notNull(value: unknown, code: string): ErrorValidation | null {
		return value !== null && value !== undefined ? null : ErrorValidation.new(code, value);
	}

	static notEmpty(value: string | null | undefined, code: string): ErrorValidation | null {
		return value?.trim() ? null : ErrorValidation.new(code, value);
	}

	static lengthLessThan(value: string | readonly unknown[], max: number, code: string): ErrorValidation | null {
		return value.length < max ? null : ErrorValidation.new(code, value, { max });
	}

	static lengthAtMost(value: string | readonly unknown[], max: number, code: string): ErrorValidation | null {
		return value.length <= max ? null : ErrorValidation.new(code, value, { max });
	}

	static lengthGreaterThan(value: string | readonly unknown[], min: number, code: string): ErrorValidation | null {
		return value.length > min ? null : ErrorValidation.new(code, value, { min });
	}

	static lengthAtLeast(value: string | readonly unknown[], min: number, code: string): ErrorValidation | null {
		return value.length >= min ? null : ErrorValidation.new(code, value, { min });
	}

	static regex(value: string, pattern: RegExp, code: string): ErrorValidation | null {
		return pattern.test(value) ? null : ErrorValidation.new(code, value);
	}
}
