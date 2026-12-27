import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { createServer } from "node:http";
import { env } from "./src/core/config/env.js";
import { prisma } from "./src/core/db/prisma.js";
import { resolvers, typeDefs, type GraphQLContext } from "./src/core/graphql/schema.js";
import { app } from "./app.js";
import { authService } from "./src/features/auth/auth.controller.js";

const httpServer = createServer(app);
const apolloServer = new ApolloServer<GraphQLContext>({
  typeDefs,
  resolvers,
  introspection: env.NODE_ENV !== "production",
});

async function startServer(): Promise<void> {
  await apolloServer.start();

  app.use("/graphql", expressMiddleware(apolloServer, {
    context: async ({ req, res }) => {
      const abortController = new AbortController();
      const abortIfDisconnected = () => {
        if (!res.writableEnded) abortController.abort();
      };
      res.once("close", abortIfDisconnected);
      res.once("finish", () => res.off("close", abortIfDisconnected));
      const token = req.cookies?.["skillpilot_session"];
      const authStart = performance.now();
      let user = token ? await authService.getUserFromSession(token) : null;
      console.info("ai_latency", {
        stage: "graphql_session_lookup",
        durationMs: Math.round(performance.now() - authStart),
        authenticated: Boolean(user),
      });
      return { prisma, req, res, user, signal: abortController.signal };
    }
  }),
  );

  await new Promise<void>((resolve, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(env.PORT, () => {
      httpServer.off("error", reject);
      resolve();
    });
  });

  console.log(`SkillPilot API listening on http://localhost:${env.PORT}`);
  console.log(`GraphQL endpoint available at http://localhost:${env.PORT}/graphql`);
}

async function shutdown(signal: string): Promise<void> {
  console.log(`${signal} received. Closing API and database connections.`);
  await apolloServer.stop();
  await new Promise<void>((resolve, reject) => {
    httpServer.close((error) => (error ? reject(error) : resolve()));
  });
  await prisma.$disconnect();
}

process.on("SIGINT", () => void shutdown("SIGINT").catch(console.error));
process.on("SIGTERM", () => void shutdown("SIGTERM").catch(console.error));

startServer().catch(async (error: unknown) => {
  console.error("Failed to start SkillPilot API", error);
  await apolloServer.stop();
  await prisma.$disconnect();
  process.exitCode = 1;
});
