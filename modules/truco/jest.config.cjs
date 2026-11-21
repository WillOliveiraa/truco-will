module.exports = {
	testEnvironment: 'node',
	watchman: false,
	roots: ['<rootDir>/test'],
	collectCoverage: true,
	collectCoverageFrom: ['<rootDir>/src/**/*.ts'],
	coverageReporters: ['text'],
	moduleNameMapper: {
		'^@/test/(.*)$': '<rootDir>/test/$1',
		'^@/(.*)$': '<rootDir>/src/$1',
	},
	transform: {
		'^.+\\.ts$': ['ts-jest', { tsconfig: { rootDir: '.', module: 'CommonJS', moduleResolution: 'Node' } }],
	},
};
