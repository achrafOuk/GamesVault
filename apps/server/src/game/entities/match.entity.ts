import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { PlayerMatchStats } from './player-match-stats.entity';

@Entity('matches')
export class Match {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 20 })
  winner: 'red' | 'blue' | 'draw';

  @Column({ type: 'varchar', unique: true })
  roomId: string;

  @Column({ type: 'int' })
  blueScore: number;

  @Column({ type: 'int' })
  redScore: number;

  @Column({ type: 'int' })
  duration: number; // in seconds

  @Column({ type: 'int', nullable: true })
  mvpUserId: number | null; // MVP player ID

  @CreateDateColumn()
  playedAt: Date;

  @OneToMany(() => PlayerMatchStats, (stats) => stats.match, { cascade: true })
  playerStats: PlayerMatchStats[];
}
