import { JwtTokenProvider } from '@infrastructure/providers/jwtTokenProvider';

describe('JwtTokenProvider', () => {
  const sut = new JwtTokenProvider();
  const payload = { sub: 't1', role: 'TRAINER' as const };

  it('gera refresh tokens diferentes para o mesmo payload no mesmo segundo', () => {
    const a = sut.generateRefreshToken(payload);
    const b = sut.generateRefreshToken(payload);

    expect(a).not.toBe(b);
    expect(sut.hashToken(a)).not.toBe(sut.hashToken(b));
  });

  it('o refresh token continua verificável e devolve o payload', () => {
    const token = sut.generateRefreshToken(payload);

    expect(sut.verifyRefreshToken(token)).toEqual(payload);
  });
});