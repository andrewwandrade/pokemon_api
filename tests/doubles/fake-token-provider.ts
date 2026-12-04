import { ITokenProvider, TokenPayload } from '@domain/providers/ITokenProvider';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';

export class FakeTokenProvider implements ITokenProvider {
  private counter = 0;
  public expiration = new Date('2030-01-01T00:00:00.000Z');

  generateAccessToken(payload: TokenPayload): string {
    return `access:${payload.sub}:${payload.role}`;
  }

  generateRefreshToken(payload: TokenPayload): string {
    return `refresh:${payload.sub}:${payload.role}:${++this.counter}`;
  }

  verifyAccessToken(token: string): TokenPayload {
    const [, sub, role] = token.split(':');
    return { sub, role } as TokenPayload;
  }

  verifyRefreshToken(token: string): TokenPayload {
    if (!token.startsWith('refresh:')) {
        throw new UnauthorizedError('Token inválido');
    }
    const [, sub, role] = token.split(':');
    return { sub, role } as TokenPayload;
    }

  hashToken(token: string): string {
    return `hash:${token}`;
  }

  getExpiration(): Date {
    return this.expiration;
  }
}