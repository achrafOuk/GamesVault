import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToOne,
	JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('football_stats')
export class FootballStats {
	@PrimaryGeneratedColumn({ name: 'football_stats_id' })
	footballStatsId: number;

	@OneToOne(() => User, (user) => user.footballStats)
	@JoinColumn({ name: 'user_id', referencedColumnName: 'id' })
	user: User;

	@Column({ type: 'int', default: 0 })
	goals: number;

	@Column({ type: 'int', default: 0 })
	assists: number;

	@Column({ type: 'int', default: 0 })
	mvp: number;
}
