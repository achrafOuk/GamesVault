import {
    ConflictException,
	Injectable,
	NotFoundException,
	UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { UsersService } from "../users/users.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { AchievementsService } from "../achievements/achievements.service";
import { UserGameProfileService } from "../games/user-game-profile.service";
import { GameType } from "../games/entities/game-type.enum";

@Injectable()
export class AuthService {
	constructor(
		private usersService: UsersService,
		private jwtService: JwtService,
		private achievementsService: AchievementsService,
		private userGameProfileService: UserGameProfileService,
	) {}

	async validateUser(email: string, password: string) {
		const user = await this.usersService.findByEmail(email);
		if (user && (await bcrypt.compare(password, user.password))) {
			const { password: _, ...result } = user;
			return result;
		}
		return null;
	}

	async login(loginDto: LoginDto) {
		const user = await this.validateUser(loginDto.email, loginDto.password);
		if (!user) {
			throw new UnauthorizedException("Invalid credentials");
		}

		if (user.isTwoFaEnabled) {
			const tempPayload = { id: user.id, email: user.email, isTwoFaTemp: true };
			return {
				requiresTwoFa: true,
				tempToken: this.jwtService.sign(tempPayload, { expiresIn: "5m" }),
			};
		}

		const payload = { id: user.id, email: user.email };
		return {
			access_token: this.jwtService.sign(payload),
		};
	}

	private async createUserData(userId: number)
	{
		await this.achievementsService.createUserAchievements(userId);
		await Promise.all([
			this.userGameProfileService.findOrCreateProfile(
				userId,
				GameType.EXPLODING_GAME,
			),
			this.userGameProfileService.findOrCreateProfile(userId, GameType.FOOTBALL),
		]);
	}

	async register(registerDto: RegisterDto) {
		const hashedPassword = await bcrypt.hash(registerDto.password, 10);
		if (await this.usersService.findByEmail(registerDto.email)) {
			throw new ConflictException("Email already in use");
		}
		if (await this.usersService.findByNickname(registerDto.nickname)) {
			throw new ConflictException("Nickname already in use");
		}
		const user = await this.usersService.create({
			...registerDto,
			password: hashedPassword,
		});
		const { password: _, ...result } = user;
		this.createUserData(user.id)
		return result;
	}

	async getMe(userId: number) {
		const user = await this.usersService.findOne(userId);
		if (!user) {
			throw new UnauthorizedException("User not found");
		}
		return user;
	}

	signToken(payload: { id: number; email: string }): string {
		return this.jwtService.sign(payload);
	}

	async verifyToken(token: string) {
		try {
			const payload = this.jwtService.verify(token);
			const user = await this.usersService.findOne(payload.id);
			if (!user) {
				throw new NotFoundException("User not found");
			}
			const { password: _password, ...userWithoutPassword } = user;
			return userWithoutPassword;
		} catch {
			return null;
		}
	}
}
