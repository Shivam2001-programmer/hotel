
import { app } from "./app";
import { env } from "./config/env";
import { redis } from "./infra/redis";

const server = app.listen(env.port, () => {

  console.info(
    `[API] Server running on port ${env.port}`
  );

});

async function shutdown(signal: string) {

  console.info(`[API] Received ${signal}`);

  server.close(async () => {
    await redis.quit();
    process.exit(0);
  });
}

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});
