import "dotenv/config";
import Fastify from "fastify";
import fastifyCors from "@fastify/cors";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";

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
    servers: [
      { url: "http://localhost:3000" }
    ],
  },
});

// ROUTES MUST BE INSIDE A PLUGIN when using OpenAPI mode
fastify.register(async (app) => {
  app.put("/some-route/:id", {
    schema: {
      operationId: "updateSomething",   // IMPORTANT: avoids silent ignore
      tags: ["user"],
      description: "Update a resource",
      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string" }
        }
      },
      body: {
        type: "object",
        properties: {
          hello: { type: "string" }
        }
      },
      response: {
        200: {
          type: "object",
          properties: {
            hello: { type: "string" }
          }
        }
      }
    }
  }, async (req, reply) => {
    return { hello: "updated" };
  });
  app.get("/health-check", {
    schema: {
      description: "Check API health",
      tags: ["health"],
      summary: "Returns basic health info",
      response: {
        200: {
          description: "Successful health check",
          type: "object",
          properties: {
            name: { type: "string", example: "test name" },
            id: { type: "string", example: "test id" },
            obj: {
              type: "object",
              properties: {
                ob: { type: "string", example: "dd" },
                oo: { type: "string", example: "aa" }
              }
            }
          }
        }
      }
    }
  }, (req, res) => {
    return {
      name: ["A", "B", "C"][Math.floor(2 * Math.random())],
      id: "test id",
      obj: {
        ob: "dd",
        oo: "aa"
      }
    }
  })
});

// SWAGGER UI
fastify.register(fastifySwaggerUi, {
  routePrefix: "/docs",
});

await fastify.ready();
fastify.listen({ port: 3000 });

console.log("Docs → http://localhost:3000/docs");
console.log("JSON → http://localhost:3000/docs/json");
