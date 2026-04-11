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

    @Column({ type: 'varchar', length: 255, nullable: true, select: false })
    password: string;

    @Column({ type: 'varchar', length: 200, nullable: true })
    quote: string;

    @Column({ type: 'varchar', length: 500, nullable: true })
    profilePic: string;

    @Column({ type: 'boolean', default: false })
    isOnline: boolean;

    @Column({ type: 'boolean', default: false })
    isTwoFaEnabled: boolean;

    @Column({ type: 'varchar', length: 255, nullable: true, select: false })
    twoFaSecret: string;

    @Column({ type: 'varchar', length: 255, nullable: true, unique: true })
    googleId: string | null;
}
