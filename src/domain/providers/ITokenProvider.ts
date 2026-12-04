import { Role } from '@domain/entities/trainer';

export interface TokenPayload {
  sub: string;
  role: Role;
}

export interface ITokenProvider {
  generateAccessToken(payload: TokenPayload): string;
  generateRefreshToken(payload: TokenPayload): string;
  verifyAccessToken(token: string): TokenPayload;
  verifyRefreshToken(token: string): TokenPayload;
  getExpiration(token: string): Date;
  hashToken(token: string): string;
}
