import { v4 as uuid, validate } from 'uuid';
import Errors from '../constants/errors';
import ErrorValidation from '../error/erro-validation';

export class Id {
	readonly value: string;
	readonly new: boolean;

	constructor(value?: string) {
		this.value = value ?? uuid();
		this.new = !value;

		if (!validate(this.value)) ErrorValidation.throw(Errors.INVALID_ID, this.value);
	}

	static get new() {
		return new Id();
	}

	equals(id: Id) {
		return this.value === id.value;
	}

	notEquals(id: Id) {
		return this.value !== id.value;
	}
}
