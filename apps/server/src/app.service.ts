import { Injectable, OnModuleInit } from '@nestjs/common';
import { AchievementsService } from './achievements/achievements.service';

@Injectable()
export class AppService implements OnModuleInit{
  constructor(
    private readonly achivementsService: AchievementsService
  )
  { }

  async onModuleInit() {
    // seed the achievements in the db
    this.achivementsService.seedAchievements();
     console.log('Module has been initialized');
  }

  getHello(): string {
    return 'Hello World!';
  }
  testHello(user: string): string {
    return `Hello ${user}`;
  }
}
