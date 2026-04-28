import { Module, forwardRef } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { TwoFaService } from "./two-fa.service";
import { AuthController } from "./auth.controller";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { GoogleStrategy } from "./strategies/google.strategy";
import { WsGuardGuard } from "./guards/ws-guard.guard";
import { UsersModule } from "../users/users.module";
import { AchievementsModule } from "../achievements/achievements.module";
import { GamesModule } from "../games/games.module";

@Module({
	imports: [
		forwardRef(() => UsersModule),
		forwardRef(() => AchievementsModule),
		GamesModule,
		PassportModule,
		JwtModule.registerAsync({
			useFactory: () => ({
				secret: process.env.JWT_SECRET || "your-secret-key",
				signOptions: { expiresIn: "1d" },
			}),
		}),
	],
	controllers: [AuthController],
	providers: [
		AuthService,
		TwoFaService,
		JwtStrategy,
		GoogleStrategy,
		WsGuardGuard,
	],
	exports: [AuthService, JwtModule, WsGuardGuard],
})
export class AuthModule {}
