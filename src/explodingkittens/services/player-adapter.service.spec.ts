import { Test, TestingModule } from '@nestjs/testing';
import { PlayerAdapterService } from './player-adapter.service';

describe('PlayerAdapterService', () => {
  let service: PlayerAdapterService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlayerAdapterService],
    }).compile();

    service = module.get<PlayerAdapterService>(PlayerAdapterService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
