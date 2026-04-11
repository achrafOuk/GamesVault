import {  Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { AchievementsService } from './achievements.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ApiOkResponse, ApiOperation, ApiParam } from '@nestjs/swagger';
import { AchievementDto } from './dto/achievements.dto';
// import { SuccessResponseDto } from '../match-making/match-making.controller';

@Controller('achievements')
export class AchievementsController {
  constructor(private readonly achievementsService: AchievementsService) {
    // get user achievements
  }

  @Get('user/:id')
  @ApiOperation({ summary: 'get the achievements of a user' })
  @ApiParam({
    name: 'id',
    example: 42,
    description: 'User ID',
  })
  @ApiOkResponse({
    description: 'Invite sent successfully',
    type: AchievementDto,
  })
  async getUserAchievements(
    @Param('id', ParseIntPipe) userId: number,
  )
  {
    const result = await this.achievementsService.getUserAchievemnts(userId);
    return result;
  }


}
