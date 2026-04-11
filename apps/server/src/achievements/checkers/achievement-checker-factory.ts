import { Injectable } from "@nestjs/common";
import { ExplodingKittensAchievementChecker } from "./exploding-kittens-achievement-checker";
import { FootballChecker } from "./football-checker";
import { IachievementChecker } from "./iachievement-checker";

@Injectable()
export class AchievementCheckerFactory {
	constructor(
		private readonly footballChecker: FootballChecker,
		private readonly explodingKittensChecker: ExplodingKittensAchievementChecker,
	) {}
	getChecker(gameName: string): IachievementChecker {
		switch (gameName) {
			case "football":
				return this.footballChecker;
			case "exploding_kittens":
				return this.explodingKittensChecker;
			default:
				throw new Error(`No achievement checker defined for ${gameName}`);
		}
	}
}
