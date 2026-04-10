import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Message } from './message.entity';

@Entity('chats')
@Unique(['user1Id', 'user2Id'])
export class Chat {
  @PrimaryGeneratedColumn({ name: 'chat_id' })
  id: number;

  @Column({ name: 'user1_id' })
  user1Id: number;

  @Column({ name: 'user2_id' })
  user2Id: number;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user1_id' })
  user1: User;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user2_id' })
  user2: User;

  @OneToMany(() => Message, (message) => message.chat)
  messages: Message[];
}
