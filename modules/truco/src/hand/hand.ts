import type { Round } from '@/round';
import { Entity, type EntityProps } from '@/shared/vo/entity';
import { Team, type ITeamProps } from '@/team';

export const HAND_STATUS = {
	IN_PROGRESS: 'IN_PROGRESS',
	FINISHED: 'FINISHED',
} as const;

export type THandStatus = keyof typeof HAND_STATUS;

export interface IHandProps extends EntityProps {
	teamA: ITeamProps;
	teamB: ITeamProps;
	rounds?: readonly Round[];
	result?: { readonly type: 'win'; readonly teamId: string };
}

export class Hand extends Entity<Hand, IHandProps> {
	readonly rounds: readonly Round[];
	readonly teamA: Team;
	readonly teamB: Team;

	private constructor(props: IHandProps) {
		const rounds = Object.freeze([...(props.rounds ?? [])]);
		super({ ...props, rounds });
		this.rounds = rounds;
		this.teamA = new Team(this.props.teamA);
		this.teamB = new Team(this.props.teamB);
	}

	static initialize(teamA: Team, teamB: Team): Hand {
		return new Hand({ teamA: teamA.props, teamB: teamB.props });
	}

	registerRound(round: Round): Hand {
		const hasSameTeams = round.teamA.equals(this.teamA) && round.teamB.equals(this.teamB);
		const isDuplicate = this.rounds.some((registeredRound) => registeredRound.equals(round));
		if (this.isFinished || !round.isFinishedStatus || !hasSameTeams || isDuplicate) return this;

		const rounds = [...this.rounds, round];
		const winnerId = round.result?.type === 'win' ? round.result.teamId : undefined;
		const wins = winnerId
			? rounds.filter(({ result }) => result?.type === 'win' && result.teamId === winnerId).length
			: 0;
		const result = winnerId && wins === 2 ? { type: 'win' as const, teamId: winnerId } : undefined;

		return this.clone({ ...this.props, rounds, result });
	}

	get result(): IHandProps['result'] {
		return this.props.result;
	}

	get status(): THandStatus {
		return this.isFinished ? HAND_STATUS.FINISHED : HAND_STATUS.IN_PROGRESS;
	}

	get isFinished(): boolean {
		return this.result !== undefined;
	}
}
