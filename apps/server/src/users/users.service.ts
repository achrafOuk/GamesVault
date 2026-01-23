import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';

export const getUserFromSocket = (client: Socket) => {
  const cookie = client.handshake.headers.cookie;

  return cookie
    ?.split('; ')
    .find((c) => c.startsWith('access_token='))
    ?.split('=')[1];
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create(createUserDto);
    return this.usersRepository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      select: [
        'id',
        'firstName',
        'lastName',
        'email',
        'phoneNumber',
        'password',
        'profilePic',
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

  remove(id: number) {
    return this.usersRepository.delete(id);
  }

  async searchUsers(query: string, currentUserId: number) {
    const searchTerm = `%${query}%`;
    return this.usersRepository
      .createQueryBuilder('user')
      .where('user.id != :currentUserId', { currentUserId })
      .andWhere(
        '(user.firstName ILIKE :searchTerm OR user.lastName ILIKE :searchTerm OR user.email ILIKE :searchTerm)',
        { searchTerm },
      )
      .select([
        'user.id',
        'user.firstName',
        'user.lastName',
        'user.email',
        'user.phoneNumber',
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
}
