import { Card } from '@/card';
import { Deck } from '@/deck';
import { Hand } from '@/hand';
import * as truco from '@/index';
import { Match } from '@/match';
import { Move } from '@/move';
import { Player } from '@/player';
import { Round } from '@/round';
import { PAULISTA_RANK_ORDER } from '@/shared/constants';
import { PaulistaCardRanking } from '@/shared/paulista-card-ranking';
import { expect, test } from '@jest/globals';

test('Expõe as entidades e o ranking paulista na API pública do módulo', () => {
	expect(truco).toMatchObject({
		Card,
		Deck,
		Hand,
		Match,
		Move,
		Player,
		Round,
		PAULISTA_RANK_ORDER,
		PaulistaCardRanking,
	});
});
