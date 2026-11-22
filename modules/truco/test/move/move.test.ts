import CardBuilder from '@/test/data/card-builder';
import MoveBuilder from '@/test/data/move-builder';
import PlayerBuilder from '@/test/data/player-builder';
import { describe, expect, test } from '@jest/globals';

describe('Jogada', () => {
	const player1 = PlayerBuilder.create().now();
	const sevenHearts = CardBuilder.create('7', 'hearts').now();
	const move = MoveBuilder.create(player1, sevenHearts).now();

	test('Preserva a identidade do jogador e os dados da carta jogada', () => {
		expect(move.player.id.equals(player1.id)).toBe(true);
		expect(move.card.id.equals(sevenHearts.id)).toBe(true);
		expect(move.card.equals(sevenHearts)).toBe(true);
	});
});
