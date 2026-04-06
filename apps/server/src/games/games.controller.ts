import { Controller } from "@nestjs/common";
import { GamesService } from "./games.service";

@Controller("games")
export class GamesController {
	constructor(private readonly gamesService: GamesService) {}
	// endpoint to store a games results (first/second)
	// endpoint to get the games results (first/second)
	// endpoint to get the matches history
	// endpoint to get the stats (level, win, loss, played matches....)
}
