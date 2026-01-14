import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtService } from '@nestjs/jwt';

export type User = { id: number; username: string};

@Injectable()
export class UsersService {
  constructor( private jwtService: JwtService,) { }

  private readonly users: User[] = [
    { id: 1, username: 'alice'},
    { id: 2, username: 'bob'},
  ];

  async findOne(username: string): Promise<User | undefined> {
    return this.users.find(user => user.username === username);
  }

  async findFriends(id:number)
  {
    console.log('user:', id)
    return this.users.filter(user => user.id !== id);
  }

  async validateUser(username: string): Promise<any> {
    const user = await this.findOne(username);
    if (user ) {
      const { ...result } = user;
      return result;
    }
    return null;
  }

  async login(username: string) {
    const user = await this.validateUser(username);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { username: user.username, sub: user.id };
    return user.id
  }
}