import { redis } from "../../db/redis";

export class CacheService {

  async get<T>(key: string): Promise<T | null> {

    const value = await redis.get(key);

    if (!value) return null;

    return JSON.parse(value);

  }

  async set(key: string, value: unknown, ttl = 300) {

    await redis.set(
      key,
      JSON.stringify(value),
      {
        EX: ttl,
      }
    );

  }

  async delete(key: string) {

    await redis.del(key);

  }

}