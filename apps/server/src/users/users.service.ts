import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export type User = { id: number; username: string};

@Injectable()
export class UsersService {
  private onlineUsers:Map<User['id'], Set<string>>;
  constructor( private jwtService: JwtService,) {
    this.onlineUsers = new Map();
   }
  private readonly users: User[] = [
    { id: 1, username: 'alice'},
    { id: 2, username: 'bob'},
  ];
    public setOnline(userId: User['id'], socketId: string)
  {
    if (this.onlineUsers.has(userId))
    {
      this.onlineUsers[userId].add(socketId);
      return ;
    }
    let mySocketsSet = new Set();
    mySocketsSet.add(socketId);
    this.onlineUsers[userId] = socketId;
  }
  
  public setOffline(userId: User['id'], socketId:string)
  {
    if (this.onlineUsers.has(userId))
    {
      this.onlineUsers[userId].remove(socketId);
      if (this.onlineUsers[userId].size === 0)
      {
        delete this.onlineUsers[userId];
      }
    }
  }

  public getIsUserOnline(userId: User['id'])
  {
    return this.onlineUsers.has(userId);
  }

  public getOnlineUser()
  {
    let onlineUsers = this.users.filter((user:User)=>{
      if (this.onlineUsers.has(user.id))
      {
        return user;
      }
    });
    return onlineUsers;
  }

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