import { PrismaClient, RefreshToken as RefreshTokenRow } from '@prisma/client';
import { IRefreshTokenRepository } from '@domain/repositories/IRefreshTokenRepository';
import {
  CreateRefreshTokenData,
  RefreshToken,
} from '@domain/entities/refreshToken';

export class PrismaRefreshTokenRepository implements IRefreshTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(data: CreateRefreshTokenData): Promise<RefreshToken> {
    const row = await this.prisma.refreshToken.create({
      data: {
        tokenHash: data.tokenHash,
        trainerId: data.trainerId,
        expiresAt: data.expiresAt,
      },
    });
    return this.toDomain(row);
  }

  async findByHash(tokenHash: string): Promise<RefreshToken | null> {
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
    return row ? this.toDomain(row) : null;
  }

  async revoke(id: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllByTrainer(trainerId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { trainerId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private toDomain(row: RefreshTokenRow): RefreshToken {
    return {
      id: row.id,
      tokenHash: row.tokenHash,
      trainerId: row.trainerId,
      expiresAt: row.expiresAt,
      revokedAt: row.revokedAt,
      createdAt: row.createdAt,
    };
  }
}
