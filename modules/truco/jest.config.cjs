module.exports = {
	testEnvironment: 'node',
	watchman: false,
	roots: ['<rootDir>/test'],
	moduleNameMapper: {
		'^@/test/(.*)$': '<rootDir>/test/$1',
		'^@/(.*)$': '<rootDir>/src/$1',
	},
	transform: {
		'^.+\\.ts$': ['ts-jest', { tsconfig: { rootDir: '.', module: 'CommonJS', moduleResolution: 'Node' } }],
	},
};
