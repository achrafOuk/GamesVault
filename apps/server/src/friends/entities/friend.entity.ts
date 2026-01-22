import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('friends')
export class Friend {
    @PrimaryColumn({ type: 'int' })
    user_id: number;

    @PrimaryColumn({ type: 'int' })
    friend_id: number;

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;

    @Column({ type: 'boolean', default: false })
    is_accepted: boolean;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'friend_id' })
    friend: User;
}
