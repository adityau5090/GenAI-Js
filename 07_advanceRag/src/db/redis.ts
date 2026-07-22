import { createClient } from "redis";

const redis = createClient({
  url: process.env.REDIS_URL,
});

redis.on("connect", () => {
  console.log("🟡 Connecting to Redis...");
});

redis.on("ready", () => {
  console.log("✅ Redis Connected");
});

redis.on("reconnecting", () => {
  console.log("🔄 Reconnecting to Redis...");
});

redis.on("error", (error) => {
  console.error("❌ Redis Error:", error);
});

redis.on("end", () => {
  console.log("🔴 Redis Connection Closed");
});

let connected = false;

export async function connectRedis() {
  if (connected) return;

  await redis.connect();

  connected = true;
}

export { redis };