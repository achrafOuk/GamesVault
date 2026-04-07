import { Test, TestingModule } from "@nestjs/testing";
import { UserGameProfileService } from "./user-game-profile.service";

describe("UserGameProfileService", () => {
	let service: UserGameProfileService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [UserGameProfileService],
		}).compile();

		service = module.get<UserGameProfileService>(UserGameProfileService);
	});

	it("should be defined", () => {
		expect(service).toBeDefined();
	});
});
