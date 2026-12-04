export interface RefreshToken {
  id: string;
  tokenHash: string;
  trainerId: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export type CreateRefreshTokenData = Pick<
  RefreshToken,
  'tokenHash' | 'trainerId' | 'expiresAt'
>;
