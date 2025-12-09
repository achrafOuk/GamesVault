import "dotenv/config";
import fastifyCookie from "@fastify/cookie";
import fastifyCors from "@fastify/cors";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import Fastify from "fastify";
import { Server } from "socket.io";
import { z } from "zod";

const fastify = Fastify({ logger: true });

const baseCorsConfig = {
	origin: process.env.CORS_ORIGIN || "",
	methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
	allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
	credentials: true,
	maxAge: 86400,
};
// CORS
fastify.register(fastifyCors, baseCorsConfig);

// SWAGGER
fastify.register(fastifySwagger, {
	openapi: {
		openapi: "3.0.0",
		info: {
			title: "Test Swagger",
			version: "1.0.0",
		},
		servers: [{ url: "http://localhost:3000" }],
	},
});

fastify.register(fastifyCookie, {
	secret: "your-secret-key-for-signing-cookies", // Required for signed cookies
});

const tokenSchema = z.object({
	username: z.string().min(3).max(20),
});

fastify.register(async () => {
	fastify.post(
		"/getToken",
		{
			schema: { body: z.toJSONSchema(tokenSchema, { target: "openapi-3.0" }) },
		},
		async (req, res) => {
			res.setCookie("auth", "toooooookken", {
				path: "/",
				expires: new Date(Date.now() + 24 * 60 * 60 * 60 * 1000),
				httpOnly: true,
				secure: false,
				sameSite: "lax",
			});
			return { hello: "world" };
		},
	);
});

const io = new Server({
	cors: baseCorsConfig,
	transports: ["websocket"],
	cookie: true,
});

io.on("connection", (socket) => {
	console.log("A user connected");
	console.log(socket.handshake);
	socket.on("test", (data) => {
		console.log(data);
	});
	socket.on("disconnect", () => {
		console.log("A user disconnected");
	});
});

io.listen(4000);

// SWAGGER UI
fastify.register(fastifySwaggerUi, {
	routePrefix: "/docs",
});

fastify.ready();
fastify.listen({ port: 3000 });

console.log("Docs → http://localhost:3000/docs");
console.log("JSON → http://localhost:3000/docs/json");
