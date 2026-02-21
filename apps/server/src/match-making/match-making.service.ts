import {
  Injectable
} from '@nestjs/common';
import { MatchmakingGateway } from './matchmaking.gateway';

@Injectable()
export class MatchMakingService {

  constructor(
    private readonly matchMakingGateway: MatchmakingGateway,
  ) {}
}
