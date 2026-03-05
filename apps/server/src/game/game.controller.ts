import { Controller, Get, Param, Query, NotFoundException, Delete } from '@nestjs/common';
import { ApiTags, ApiOkResponse, ApiNotFoundResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GameService } from './game.service';
import { MatchDto } from './dto/match.dto';
import { UserStatsDto } from './dto/user-stats.dto';

@Controller('game')
@ApiTags('game')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Get('stats/:userId')
  @ApiParam({ name: 'userId', type: Number })
  @ApiOkResponse({ type: UserStatsDto })
  @ApiNotFoundResponse()
  async getUserStats(@Param('userId') userId: string) {
    const stats = await this.gameService.getUserStats(+userId);
    if (!stats) {
      throw new NotFoundException('User not found');
    }
    return stats;
  }

  @Get('history/:userId')
  @ApiParam({ name: 'userId', type: Number })
  @ApiQuery({ name: 'limit', type: Number, required: false })
  @ApiOkResponse({ type: [MatchDto] })
  @ApiNotFoundResponse()
  async getUserMatchHistory(
    @Param('userId') userId: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Math.min(Math.max(parseInt(limit), 1), 100) : 10;
    const history = await this.gameService.getUserMatchHistory(+userId, parsedLimit);
    if (!history || history.length === 0) {
      return [];
    }
    return history;
  }

  @Get(':matchId')
  @ApiParam({ name: 'matchId', type: Number })
  @ApiOkResponse({ type: MatchDto })
  @ApiNotFoundResponse()
  async getMatchDetails(@Param('matchId') matchId: string) {
    const match = await this.gameService.getMatchById(+matchId);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    return match;
  }

  @Delete('reset')
  @ApiOkResponse({ description: 'Game data reset successfully' })
  async resetGames() {
    await this.gameService.reset();
  }
}
