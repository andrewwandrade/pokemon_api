import { randomUUID } from 'node:crypto';
import { IRefreshTokenRepository } from '@domain/repositories/IRefreshTokenRepository';
import {
  RefreshToken,
  CreateRefreshTokenData,
} from '@domain/entities/refreshToken';

export class InMemoryRefreshTokenRepository implements IRefreshTokenRepository {
  public items: RefreshToken[] = [];

  async save(data: CreateRefreshTokenData): Promise<RefreshToken> {
    const token: RefreshToken = {
      id: randomUUID(),
      tokenHash: data.tokenHash,
      trainerId: data.trainerId,
      expiresAt: data.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    };
    this.items.push(token);
    return token;
  }

  async findByHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.items.find((t) => t.tokenHash === tokenHash) ?? null;
  }

  async revoke(id: string): Promise<void> {
    const token = this.items.find((t) => t.id === id);
    if (token) token.revokedAt = new Date();
  }

  async revokeAllByTrainer(trainerId: string): Promise<void> {
    for (const token of this.items) {
      if (token.trainerId === trainerId && !token.revokedAt) {
        token.revokedAt = new Date();
      }
    }
  }
}