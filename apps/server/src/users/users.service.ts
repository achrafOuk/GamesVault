import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { AchievementsService } from '../achievements/achievements.service';
import { UserGameProfileService } from '../games/user-game-profile.service';
import { GameType } from '../games/entities/game-type.enum';


@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private achievementsService: AchievementsService,
    private userGameProfileService: UserGameProfileService,
  ) { }

  private async createUserData(userId: number) {
    await this.achievementsService.createUserAchievements(userId);
    await Promise.all([
      this.userGameProfileService.findOrCreateProfile(
        userId,
        GameType.EXPLODING_GAME,
      ),
      this.userGameProfileService.findOrCreateProfile(userId, GameType.FOOTBALL),
    ]);
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create(createUserDto);
    return this.usersRepository.save(user);
  }

  async getUserNameById(userId: number) {
    return this.usersRepository.findOne({
      where: { id: userId },
      select: ['id', 'firstName', 'profilePic',],
    });

  }

  async findByNickname(nickname: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { nickname },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      select: [
        'id',
        'firstName',
        'lastName',
        'email',
        'password',
        'nickname',
        'profilePic',
        'isTwoFaEnabled',
      ],
    });
  }

  findAll() {
    return this.usersRepository.find();
  }

  findOne(id: number) {
    return this.usersRepository.findOne({ where: { id } });
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return this.usersRepository.update(id, updateUserDto);
  }


  async searchUsers(query: string, currentUserId: number) {
    const searchTerm = `%${query}%`;
    // TODO: need to add pagination
    return this.usersRepository
      .createQueryBuilder('user')
      .where('user.id != :currentUserId', { currentUserId })
      .andWhere(
        '(user.firstName ILIKE :searchTerm OR user.lastName ILIKE :searchTerm OR user.email ILIKE :searchTerm OR user.nickname ILIKE :searchTerm)',
        { searchTerm },
      )
      .select([
        'user.id',
        'user.firstName',
        'user.lastName',
        'user.email',
        'user.nickname',
        'user.profilePic',
      ])
      .getMany();
  }

  async setUserOnline(id: number) {
    return this.usersRepository.update(id, { isOnline: true });
  }

  async setUserOffline(id: number) {
    return this.usersRepository.update(id, { isOnline: false });
  }

  async findWithTwoFaSecret(id: number): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      select: ['id', 'email', 'isTwoFaEnabled', 'twoFaSecret'],
    });
  }

  async updateTwoFa(id: number, data: { twoFaSecret?: string | null; isTwoFaEnabled?: boolean }) {
    return this.usersRepository.update(id, data as any);
  }

  async findOrCreateByGoogle(profile: {
    googleId: string;
    email: string;
    firstName: string;
    lastName: string;
    profilePic?: string;
  }): Promise<User> {
    let user = await this.usersRepository.findOne({ where: { googleId: profile.googleId } });
    if (user) return user;

    user = await this.usersRepository.findOne({ where: { email: profile.email } });
    if (user) {
      await this.usersRepository.update(user.id, { googleId: profile.googleId });
      return { ...user, googleId: profile.googleId };
    }

    const newUser = this.usersRepository.create({
      googleId: profile.googleId,
      email: profile.email,
      firstName: profile.firstName,
      lastName: profile.lastName,
      nickname: profile.email.split('@')[0],
      profilePic: profile.profilePic ?? "/header/profile default header.jpg",
    });
    const savedUser = await this.usersRepository.save(newUser);
    await this.createUserData(savedUser.id);
    return savedUser;
  }
}
