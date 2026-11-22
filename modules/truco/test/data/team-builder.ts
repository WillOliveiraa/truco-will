import type { Player } from '@/player';
import { Team, type ITeamProps } from '@/team';

export default class TeamBuilder {
	private constructor(private readonly props: ITeamProps) {}

	static create(...players: Player[]): TeamBuilder {
		return new TeamBuilder({ playerIds: players.map((player) => player.id) });
	}

	now(): Team {
		return new Team(this.props);
	}
}
