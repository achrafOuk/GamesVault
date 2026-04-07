import { Test, TestingModule } from "@nestjs/testing";
import { GamesService } from "./games.service";
import { gamesRepositoryMockProviders } from "./games.repository-mocks";

describe("GamesService", () => {
	let service: GamesService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [GamesService, ...gamesRepositoryMockProviders],
		}).compile();

		service = module.get<GamesService>(GamesService);
	});

	it("should be defined", () => {
		expect(service).toBeDefined();
	});
});
