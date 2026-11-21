module.exports = {
	testEnvironment: 'node',
	watchman: false,
	roots: ['<rootDir>/test'],
	transform: {
		'^.+\\.ts$': ['ts-jest', { tsconfig: { rootDir: '.', module: 'CommonJS', moduleResolution: 'Node' } }],
	},
};
