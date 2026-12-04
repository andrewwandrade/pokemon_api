import {
  RefreshToken,
  CreateRefreshTokenData,
} from '@domain/entities/refreshToken';

export interface IRefreshTokenRepository {
  save(data: CreateRefreshTokenData): Promise<RefreshToken>;
  findByHash(tokenHash: string): Promise<RefreshToken | null>;
  revoke(id: string): Promise<void>;
  revokeAllByTrainer(trainerId: string): Promise<void>;
}
