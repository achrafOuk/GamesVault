import { Test, TestingModule } from "@nestjs/testing";
import { GamesController } from "./games.controller";
import { GamesService } from "./games.service";
import { gamesRepositoryMockProviders } from "./games.repository-mocks";

describe("GamesController", () => {
	let controller: GamesController;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			controllers: [GamesController],
			providers: [GamesService, ...gamesRepositoryMockProviders],
		}).compile();

		controller = module.get<GamesController>(GamesController);
	});

	it("should be defined", () => {
		expect(controller).toBeDefined();
	});
});
