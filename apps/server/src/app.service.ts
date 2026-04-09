import { Injectable, OnModuleInit } from "@nestjs/common";
import { AchievementsService } from "./achievements/achievements.service";

@Injectable()
export class AppService {
	constructor(
		private readonly achivementsService: AchievementsService,
		// private
	) {}

	async onModuleInit() {
		// seed the achievements in the db
		await this.achivementsService.seedAchievements();
		console.log("Module has been initialized");
	}

	getHello(): string {
		return "Hello World!";
	}
	testHello(user: string): string {
		return `Hello ${user}`;
	}
}
