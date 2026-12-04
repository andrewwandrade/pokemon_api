import jwt, { SignOptions } from 'jsonwebtoken';
import { ITokenProvider, TokenPayload } from '@domain/providers/ITokenProvider';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { env } from '@main/config/env';
import { createHash, randomUUID } from 'crypto';

export class JwtTokenProvider implements ITokenProvider {
  generateAccessToken(p: TokenPayload) {
    return jwt.sign({ role: p.role }, env.JWT_ACCESS_SECRET, {
      subject: p.sub,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    } as SignOptions);
  }

  generateRefreshToken(p: TokenPayload) {
    return jwt.sign({ role: p.role }, env.JWT_REFRESH_SECRET, {
      subject: p.sub,
      jwtid: randomUUID(),
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    } as SignOptions);
  }

  verifyAccessToken(token: string) {
    return this.verify(token, env.JWT_ACCESS_SECRET);
  }

  verifyRefreshToken(token: string) {
    return this.verify(token, env.JWT_REFRESH_SECRET);
  }

  getExpiration(token: string): Date {
    const decoded = jwt.decode(token) as jwt.JwtPayload | null;
    if (!decoded?.exp) {
      throw new UnauthorizedError('Token sem data de expiração');
    }
    return new Date(decoded.exp * 1000);
  }

  hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private verify(token: string, secret: string): TokenPayload {
    try {
      const d = jwt.verify(token, secret) as jwt.JwtPayload;
      return { sub: d.sub as string, role: d.role };
    } catch {
      throw new UnauthorizedError('Token inválido ou expirado');
    }
  }
}
