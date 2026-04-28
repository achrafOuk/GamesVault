import { Test, TestingModule } from '@nestjs/testing';
import { DeckServiceService } from './deck-service.service';

describe('DeckServiceService', () => {
  let service: DeckServiceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeckServiceService],
    }).compile();

    service = module.get<DeckServiceService>(DeckServiceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
