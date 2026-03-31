import { Injectable, UnauthorizedException } from '@nestjs/common';

export type User = { id: number; username: string, lastTeamId: number | undefined };

@Injectable()
export class UsersService {
  public onlineUsers:Map<number, Set<string>>;
  constructor() {
    this.onlineUsers = new Map();
  }
  private readonly users: User[] = [
    { id: 1, username: 'alice', lastTeamId: undefined},
    { id: 2, username: 'bob' , lastTeamId: undefined},
  ];

  public setOnline(userId: User['id'], socketId: string) {
    let userSockets = this.onlineUsers.get(userId);
    
    if (userSockets) {
      // Existing user: add to their Set
      userSockets.add(socketId);
    } else {
      // New user: create Set first, then assign
      userSockets = new Set([socketId]);  // ✅ Create Set properly
      this.onlineUsers.set(userId, userSockets);  // Use .set(), not bracket assignment
    }
    //////console.log('User online:', userId, this.onlineUsers.has(userId))
  }

  // public setLastUserId()
  // {

  // }
  
  public setOffline(userId: User['id'], socketId: string) {
    const userSockets = this.onlineUsers.get(userId);
    
    if (userSockets) {
      userSockets.delete(socketId);  // ✅ Use delete(), not remove()
      
      if (userSockets.size === 0) {
        this.onlineUsers.delete(userId);  // ✅ Use Map.delete(), not JS delete
      }
    }
  }
  
  public getIsUserOnline(userId: User['id'])
  {
    return this.onlineUsers.get(userId);
  }

  public getOnlineUser()
  {
    let onlineUsers = this.users.filter((user:User)=>{
      if (this.getIsUserOnline(user.id))
      {
        return user;
      }
    });
    return onlineUsers;
  }

  async findOne(username: string): Promise<User | undefined> {
    return this.users.find(user => user.username === username);
  }

  async findOneById(userId: User['id']): Promise<User | undefined> {
    return this.users.find(user => user.id === userId);
  }

  async findFriends(id:number)
  {
    //////console.log('user:', id)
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