import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 100, nullable: false })
    firstName: string;

    @Column({ type: 'varchar', length: 100, nullable: false })
    lastName: string;

    @Column({ type: 'varchar', length: 100, nullable: false, unique: true })
    email: string;

    @Column({ type: 'varchar', length: 50, nullable: true, unique: true })
    nickname: string;

    @Column({ type: 'varchar', length: 255, nullable: false, select: false })
    password: string;

    @Column({ type: 'varchar', length: 500, nullable: true })
    profilePic: string;

    @Column({ type: 'boolean', default: false })
    isOnline: boolean;
}
