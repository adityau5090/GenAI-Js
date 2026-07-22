import { redis } from "../../db/redis";

export class RateLimitService {

  async allow(ip: string) {

    const key = `rate:${ip}`;

    const requests = await redis.incr(key);

    if (requests === 1) {

      await redis.expire(key, 60);

    }

    return requests <= 30;

  }

}