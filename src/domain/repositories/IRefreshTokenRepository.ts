export interface IRefreshTokenRepository {
  save(data: { tokenHash: string; trainerId: string; expiresAt: Date }): Promise<void>;
  findByHash(tokenHash: string): Promise<{ id: string; trainerId: string; expiresAt: Date; revokedAt: Date | null } | null>;
  revoke(id: string): Promise<void>;
  revokeAllByTrainer(trainerId: string): Promise<void>;
}