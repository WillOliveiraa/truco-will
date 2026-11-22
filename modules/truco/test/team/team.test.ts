import Errors from '@/shared/constants/errors';
import { Team } from '@/team';
import PlayerBuilder from '@/test/data/player-builder';
import TeamBuilder from '@/test/data/team-builder';
import { describe, expect, test } from '@jest/globals';

describe('Equipe (Team)', () => {
	test.each([1, 2, 3])('Registra os IDs de uma equipe com %i jogador(es)', (size) => {
		const players = Array.from({ length: size }, (_, index) =>
			PlayerBuilder.create(undefined, `Jogador ${index + 1}`).now(),
		);
		const team = TeamBuilder.create(...players).now();

		expect(team.playerIds.map((id) => id.value)).toEqual(players.map((player) => player.id.value));
	});

	test('Rejeita uma equipe sem jogadores', () => {
		expect(() => TeamBuilder.create().now()).toThrow(Errors.TEAM_WITHOUT_PLAYER);
	});

	test('Rejeita uma equipe quando a lista de jogadores é omitida', () => {
		expect(() => new Team({})).toThrow(Errors.TEAM_WITHOUT_PLAYER);
	});
});
