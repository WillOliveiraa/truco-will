import Errors from '@/shared/constants/errors';
import ErrorValidation from '@/shared/error/erro-validation';
import { Entity, EntityProps, Id } from '@/shared/vo';

export interface ITeamProps extends EntityProps {
	playerIds?: readonly Id[];
}

export class Team extends Entity<Team, ITeamProps> {
	readonly playerIds: readonly Id[];

	constructor(props: ITeamProps) {
		super({ ...props, playerIds: Object.freeze([...(props.playerIds ?? [])]) });
		this.playerIds = this.props.playerIds!;

		if (this.playerIds.length === 0) {
			ErrorValidation.throw(Errors.TEAM_WITHOUT_PLAYER);
		}
	}
}
