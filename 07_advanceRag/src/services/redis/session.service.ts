import { redis } from "../../db/redis";

export class SessionService {

  async create(userId: string, token: string) {

    await redis.set(
      `session:${userId}`,
      token,
      {
        EX: 60 * 60 * 24,
      }
    );

  }

  async get(userId: string) {

    return redis.get(`session:${userId}`);

  }

  async delete(userId: string) {

    await redis.del(`session:${userId}`);

  }

}