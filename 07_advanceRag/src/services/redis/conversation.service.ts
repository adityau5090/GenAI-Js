import { redis } from "../../db/redis";

export class ConversationService {

  async save(chatId: string, state: unknown) {

    await redis.set(
      `conversation:${chatId}`,
      JSON.stringify(state),
      {
        EX: 1800,
      }
    );

  }

  async get(chatId: string) {

    const data = await redis.get(`conversation:${chatId}`);

    return data ? JSON.parse(data) : null;

  }

}