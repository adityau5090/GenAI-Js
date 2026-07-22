import { redis } from "../../db/redis";

export class ProgressService {

  async update(runId: string, step: unknown) {

    await redis.set(
      `progress:${runId}`,
      JSON.stringify(step),
      {
        EX: 600,
      }
    );

  }

  async get(runId: string) {

    const data = await redis.get(`progress:${runId}`);

    return data ? JSON.parse(data) : null;

  }

}