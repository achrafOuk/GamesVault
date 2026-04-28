import type { ConfigService } from "@nestjs/config";
import type { TypeOrmModuleOptions } from "@nestjs/typeorm";

export const databaseConfig: (
	configService: ConfigService,
) => TypeOrmModuleOptions = (configService) => ({
	type: "postgres",
	host: configService.get<string>("DB_HOST"),
	port: configService.get<number>("DB_PORT"),
	username: configService.get<string>("DB_USER"),
	password: configService.get<string>("DB_PASSWORD"),
	database: configService.get<string>("DB_NAME"),
	entities: [`${__dirname}/../**/*.entity{.ts,.js}`],
	synchronize: true,
	ssl: configService.get<string>("DB_SSL") === "true",
});

console.log("config:", databaseConfig);
