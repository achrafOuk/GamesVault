import { Test, TestingModule } from '@nestjs/testing';
import { ExplodingkittensroomsService } from './explodingkittensrooms.service';

describe('ExplodingkittensroomsService', () => {
  let service: ExplodingkittensroomsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ExplodingkittensroomsService],
    }).compile();

    service = module.get<ExplodingkittensroomsService>(ExplodingkittensroomsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
