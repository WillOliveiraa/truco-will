import { expect, test } from '@jest/globals';
import * as truco from '../src';

test('loads the Truco module entry point', () => {
	expect(truco).toBeDefined();
});
