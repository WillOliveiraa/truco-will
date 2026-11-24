// Ordem das cartas comuns no Truco Paulista, da mais fraca à mais forte.
export const PAULISTA_RANK_ORDER = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'] as const;

export type TRank = (typeof PAULISTA_RANK_ORDER)[number];

/**
 * Nome dos Naipes em pt-BR:
 * clubs = paus
 * hearts = copas
 * spades = espadas
 * diamonds = ouros
 */
export const MANILHAS_SUITS = ['clubs', 'hearts', 'spades', 'diamonds'] as const;

export type TSuit = (typeof MANILHAS_SUITS)[number];

export type TResultType = 'win' | 'draw';

export type TScore = {
	readonly teamA: { readonly id: string; readonly score: number };
	readonly teamB: { readonly id: string; readonly score: number };
};
