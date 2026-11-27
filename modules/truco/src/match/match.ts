import type { Hand } from '@/hand';
import type { TScore } from '@/shared/constants';
import { Entity, type EntityProps } from '@/shared/vo/entity';
import { Team, type ITeamProps } from '@/team';

export interface IMatchProps extends EntityProps {
	teamA: ITeamProps;
	teamB: ITeamProps;
	hands?: readonly Hand[];
	score?: TScore;
}

const SCORE_TO_WIN_A_MATCH = 12;

export class Match extends Entity<Match, IMatchProps> {
	readonly teamA: Team;
	readonly teamB: Team;
	readonly hands: readonly Hand[];
	readonly score: TScore;

	private constructor(props: IMatchProps) {
		const hands = Object.freeze([...(props.hands ?? [])]);
		const teamA = new Team(props.teamA);
		const teamB = new Team(props.teamB);
		const score = Object.freeze({
			teamA: Object.freeze({ id: teamA.id.value, score: props.score?.teamA.score ?? 0 }),
			teamB: Object.freeze({ id: teamB.id.value, score: props.score?.teamB.score ?? 0 }),
		});
		super({ ...props, teamA: teamA.props, teamB: teamB.props, hands, score });
		this.teamA = teamA;
		this.teamB = teamB;
		this.hands = hands;
		this.score = score;
	}

	static initialize(teamA: Team, teamB: Team): Match {
		return new Match({ teamA: teamA.props, teamB: teamB.props });
	}

	registerScore(hand: Hand): Match {
		const hasSameTeams = hand.teamA.equals(this.teamA) && hand.teamB.equals(this.teamB);
		const isHandAlreadyRegistered = this.hands.some((registeredHand) => registeredHand.equals(hand));
		const isMatchFinished = this.teamWon !== undefined;
		const canRegisterHand = !isMatchFinished && hand.isFinished && hasSameTeams && !isHandAlreadyRegistered;
		if (!canRegisterHand) return this;

		const winnerId = hand.result?.type === 'win' ? hand.result.teamId : undefined;
		const teamAWon = winnerId === this.score.teamA.id;
		const teamBWon = winnerId === this.score.teamB.id;
		const score = {
			teamA: { ...this.score.teamA, score: this.score.teamA.score + (teamAWon ? hand.handScore : 0) },
			teamB: { ...this.score.teamB, score: this.score.teamB.score + (teamBWon ? hand.handScore : 0) },
		};

		return this.clone({ ...this.props, hands: [...this.hands, hand], score });
	}

	get teamWon(): string | undefined {
		const { teamA, teamB } = this.score;
		if (teamA.score >= SCORE_TO_WIN_A_MATCH) return teamA.id;
		if (teamB.score >= SCORE_TO_WIN_A_MATCH) return teamB.id;
		return undefined;
	}
}
