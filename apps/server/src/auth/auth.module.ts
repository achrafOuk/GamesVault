import { Module, forwardRef } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { TwoFaService } from "./two-fa.service";
import { AuthController } from "./auth.controller";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { WsGuardGuard } from "./guards/ws-guard.guard";
import { UsersModule } from "../users/users.module";
import { AchievementsService } from "../achievements/achievements.service";
import { AchievementsModule } from "../achievements/achievements.module";

@Module({
	imports: [
		forwardRef(() => UsersModule),
		forwardRef(() => AchievementsModule),
		PassportModule,
		JwtModule.register({
			secret: process.env.JWT_SECRET || "your-secret-key",
			signOptions: { expiresIn: "1d" },
		}),
	],
	controllers: [AuthController],
	providers: [
		AuthService,
		TwoFaService,
		JwtStrategy,
		WsGuardGuard,
		// AchievementsService,
	],
	exports: [AuthService, JwtModule, WsGuardGuard],
})
export class AuthModule {}
