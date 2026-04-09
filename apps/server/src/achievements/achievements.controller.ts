import {  Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { AchievementsService } from './achievements.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('achievements')
export class AchievementsController {
  constructor(private readonly achievementsService: AchievementsService) {
    // get user achievements
  }

  @Get('user/:id')
  async getUserAchievements(
    @Param('id', ParseIntPipe) userId: number,
  )
  {
    const result = await this.achievementsService.getUserAchievemnts(userId);
    return result;
  }


}
