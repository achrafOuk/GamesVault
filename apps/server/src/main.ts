import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import { ValidationPipe } from "@nestjs/common";
import express from "express";

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	app.use(cookieParser());
	app.use(express.json({ limit: "10mb" }));
	app.use(express.urlencoded({ extended: true, limit: "10mb" }));
	app.enableCors({
		// origin: "http://localhost:3001",
		// origin: ["*"],
		origin: process.env.CORS_ORIGIN,
		credentials: true,
	});
	// For development, we want to serve the Swagger docs at /docs
	if (process.env.NODE_ENV === "development") {
		const config = new DocumentBuilder()
			.setTitle("FT_Transcendence Project")
			.setDescription("Tods")
			.setVersion("1.0")
			.setOpenAPIVersion("3.0.0")
			.addTag("ft_transcendence")
			.build();

		app.useGlobalPipes(new ValidationPipe({ transform: true }));
		const document = () => SwaggerModule.createDocument(app, config);
		SwaggerModule.setup("docs", app, document, { jsonDocumentUrl: "/docs/json" });
	}
	await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
