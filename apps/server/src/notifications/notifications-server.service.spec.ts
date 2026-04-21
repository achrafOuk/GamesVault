import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsServerService } from './notifications-server.service';

describe('NotificationsServerService', () => {
  let service: NotificationsServerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationsServerService],
    }).compile();

    service = module.get<NotificationsServerService>(NotificationsServerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
