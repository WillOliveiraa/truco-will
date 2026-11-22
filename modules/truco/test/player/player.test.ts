import { Id } from '@/shared/vo';
import PlayerBuilder from '@/test/data/player-builder';
import { describe, expect, test } from '@jest/globals';

describe('Jogadores (Players)', () => {
	test('Deve criar um novo jogador', () => {
		const id = Id.new;
		const nickname = 'Jonh Doe';
		const newPlayer = PlayerBuilder.create().withId(id.value).withNickname(nickname).now();
		expect(newPlayer.id.value).toBe(id.value);
		expect(newPlayer.nickname.value).toBe(nickname);
	});
});
