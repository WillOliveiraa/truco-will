import type { Round } from '@/round';
import type { TResultType } from '@/shared/constants';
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
	handScore?: number;
	result?: {
		readonly type: TResultType;
		readonly teamId?: string;
	};
}

export class Hand extends Entity<Hand, IHandProps> {
	readonly rounds: readonly Round[];
	readonly teamA: Team;
	readonly teamB: Team;
	readonly handScore: number;

	private constructor(props: IHandProps) {
		const rounds = Object.freeze([...(props.rounds ?? [])]);
		const handScore = props.handScore ?? 1;
		super({ ...props, rounds, handScore });
		this.rounds = rounds;
		this.teamA = new Team(this.props.teamA);
		this.teamB = new Team(this.props.teamB);
		this.handScore = handScore;
	}

	static initialize(teamA: Team, teamB: Team, handScore?: number): Hand {
		return new Hand({ teamA: teamA.props, teamB: teamB.props, handScore });
	}

	registerRound(round: Round): Hand {
		const hasSameTeams = round.teamA.equals(this.teamA) && round.teamB.equals(this.teamB);
		const isRoundFinished = round.isFinishedStatus;
		const isRoundAlreadyRegistered = this.rounds.some((registeredRound) => registeredRound.equals(round));
		const canRegisterRound = !this.isFinished && isRoundFinished && hasSameTeams && !isRoundAlreadyRegistered;

		if (!canRegisterRound) return this;

		const rounds = [...this.rounds, round];
		const result = this.resolveResult(round);
		return this.clone({ ...this.props, rounds, result });
	}

	private resolveResult(round: Round): IHandProps['result'] {
		const [firstRound, secondRound] = this.rounds;
		const firstResult = firstRound?.result;
		const currentResult = round.result;
		const isSecondRound = this.rounds.length === 1;
		const isThirdRound = this.rounds.length === 2;
		const firstRoundWasDraw = firstResult?.type === 'draw';
		const firstTwoRoundsWereDraws = firstRoundWasDraw && secondRound?.result?.type === 'draw';
		const currentRoundIsDraw = currentResult?.type === 'draw';

		if (currentRoundIsDraw) {
			const allThreeRoundsWereDraws = isThirdRound && firstTwoRoundsWereDraws;
			if (allThreeRoundsWereDraws) return { type: 'draw' };

			const firstWinnerId = firstResult?.type === 'win' ? firstResult.teamId : undefined;
			const canDecideHandOnDraw = isSecondRound || isThirdRound;
			if (canDecideHandOnDraw && firstWinnerId) return { type: 'win', teamId: firstWinnerId };

			return undefined;
		}

		const winnerId = currentResult?.type === 'win' ? currentResult.teamId : undefined;
		if (!winnerId) return undefined;

		const wonAfterDraws = (isSecondRound && firstRoundWasDraw) || (isThirdRound && firstTwoRoundsWereDraws);
		const hasPreviousWin = this.rounds.some(({ result }) => result?.type === 'win' && result.teamId === winnerId);
		const hasWonHand = wonAfterDraws || hasPreviousWin;

		return hasWonHand ? { type: 'win', teamId: winnerId } : undefined;
	}

	get result(): IHandProps['result'] {
		return this.props.result;
	}

	get isFinished(): boolean {
		return this.result !== undefined;
	}
}
