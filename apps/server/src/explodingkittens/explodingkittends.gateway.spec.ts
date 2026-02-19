import { Test, TestingModule } from '@nestjs/testing';
import { ExplodingkittendsGateway } from './explodingkittends.gateway';

describe('ExplodingkittendsGateway', () => {
  let gateway: ExplodingkittendsGateway;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ExplodingkittendsGateway],
    }).compile();

    gateway = module.get<ExplodingkittendsGateway>(ExplodingkittendsGateway);
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });
});
