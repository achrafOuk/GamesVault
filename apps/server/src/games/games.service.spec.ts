import { Test, TestingModule } from "@nestjs/testing";
import { GamesService } from "./games.service";
import { gamesRepositoryMockProviders } from "./games.repository-mocks";
import { UserGameProfileService } from "./user-game-profile.service";

describe("GamesService", () => {
	let service: GamesService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				GamesService,
				UserGameProfileService,
				...gamesRepositoryMockProviders,
			],
		}).compile();

		service = module.get<GamesService>(GamesService);
	});

	it("should be defined", () => {
		expect(service).toBeDefined();
	});
});
