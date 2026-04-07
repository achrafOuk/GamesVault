import { Test, TestingModule } from "@nestjs/testing";
import { GamesController } from "./games.controller";
import { GamesService } from "./games.service";
import { gamesRepositoryMockProviders } from "./games.repository-mocks";
import { UserGameProfileService } from "./user-game-profile.service";

describe("GamesController", () => {
	let controller: GamesController;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			controllers: [GamesController],
			providers: [
				GamesService,
				UserGameProfileService,
				...gamesRepositoryMockProviders,
			],
		}).compile();

		controller = module.get<GamesController>(GamesController);
	});

	it("should be defined", () => {
		expect(controller).toBeDefined();
	});
});
