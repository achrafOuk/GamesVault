import {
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

@Injectable()
export class AuthService {
	constructor(
		private usersService: UsersService,
		private jwtService: JwtService,
		private achievementsService: AchievementsService,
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

	async register(registerDto: RegisterDto) {
		const hashedPassword = await bcrypt.hash(registerDto.password, 10);
		if (await this.usersService.findByEmail(registerDto.email)) {
			throw new UnauthorizedException("Email already in use");
		}
		if (await this.usersService.findByNickname(registerDto.nickname)) {
			throw new UnauthorizedException("Nickname already in use");
		}
		const user = await this.usersService.create({
			...registerDto,
			password: hashedPassword,
			profilePic: "/header/profile default header.jpg",
		});
		const { password: _, ...result } = user;
		// initialize the achievemnts for each user
		await this.achievementsService.createUserAchievements(user.id);
		// await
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
			const { password, ...userWithoutPassword } = user;
			return userWithoutPassword;
		} catch (error) {
			throw new UnauthorizedException("Invalid token");
		}
	}
}
