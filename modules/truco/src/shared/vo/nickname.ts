import Errors from '@/shared/constants/errors';
import Validator from '@/shared/utils/validator';

export class Nickname {
	readonly value: string;

	constructor(value: string, min: number, max: number) {
		this.value = value?.trim() ?? '';

		const errors = Validator.combine(
			Validator.notEmpty(this.value, Errors.EMPTY_NICKNAME),
			Validator.lengthAtLeast(this.value, min, Errors.NICKNAME_TOO_SHORT),
			Validator.lengthAtMost(this.value, max, Errors.NICKNAME_TOO_LONG),
		);

		if (errors) throw errors;
	}

	get complete(): string {
		return this.value;
	}

	get pascalCase() {
		const firstUpperCase = (s: string) => s.charAt(0).toUpperCase() + s.substring(1).toLowerCase();
		return this.value.split(' ').map(firstUpperCase).join(' ');
	}
}
