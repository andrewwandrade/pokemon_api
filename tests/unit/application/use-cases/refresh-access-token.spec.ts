import { RefreshTokenUseCase } from '@application/use-cases/refreshAccessToken';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { InMemoryTrainerRepository } from '@tests/doubles/in-memory-trainer-repository';
import { InMemoryRefreshTokenRepository } from '@tests/doubles/in-memory-refresh-token-repository';
import { FakeTokenProvider } from '@tests/doubles/fake-token-provider';
import { makeTrainer } from '@tests/doubles/make-trainer';

describe('RefreshTokenUseCase', () => {
  let trainers: InMemoryTrainerRepository;
  let refreshTokens: InMemoryRefreshTokenRepository;
  let tokens: FakeTokenProvider;
  let sut: RefreshTokenUseCase;

  async function startSession(trainerId = 't1') {
    const refreshToken = tokens.generateRefreshToken({
      sub: trainerId,
      role: 'TRAINER',
    });
    await refreshTokens.save({
      tokenHash: tokens.hashToken(refreshToken),
      trainerId,
      expiresAt: tokens.getExpiration(),
    });
    return refreshToken;
  }

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    refreshTokens = new InMemoryRefreshTokenRepository();
    tokens = new FakeTokenProvider();
    sut = new RefreshTokenUseCase(tokens, refreshTokens, trainers);

    trainers.items.push(makeTrainer({ id: 't1' }));
  });

  it('emite novos tokens a partir de um refresh token válido', async () => {
    const old = await startSession();

    const result = await sut.execute(old);

    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(result.refreshToken).not.toBe(old);
  });

  it('rotaciona: revoga o token antigo e salva o novo', async () => {
    const old = await startSession();

    const result = await sut.execute(old);

    const oldStored = await refreshTokens.findByHash(tokens.hashToken(old));
    const newStored = await refreshTokens.findByHash(
      tokens.hashToken(result.refreshToken),
    );

    expect(oldStored?.revokedAt).toBeInstanceOf(Date);
    expect(newStored?.revokedAt).toBeNull();
    expect(refreshTokens.items).toHaveLength(2);
  });

  it('lê a role atual do banco ao emitir o novo token', async () => {
    const old = await startSession();
    trainers.items[0].role = 'ADMIN'; 

    const result = await sut.execute(old);

    expect(result.accessToken).toContain('ADMIN');
  });

  it('rejeita um refresh token que não está salvo', async () => {
    const unknown = tokens.generateRefreshToken({ sub: 't1', role: 'TRAINER' });

    await expect(sut.execute(unknown)).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
    expect(refreshTokens.items).toHaveLength(0);
  });

  it('rejeita um token expirado', async () => {
    tokens.expiration = new Date('2000-01-01T00:00:00.000Z');
    const expired = await startSession();

    await expect(sut.execute(expired)).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });

  it('detecta reuso: token já revogado derruba todas as sessões', async () => {
    const first = await startSession();
    const second = await startSession(); 

    await sut.execute(first);
    await expect(sut.execute(first)).rejects.toBeInstanceOf(UnauthorizedError);

    const secondStored = await refreshTokens.findByHash(
      tokens.hashToken(second),
    );
    expect(secondStored?.revokedAt).toBeInstanceOf(Date);
    expect(refreshTokens.items.every((t) => t.revokedAt)).toBe(true);
  });

  it('rejeita se o treinador foi removido', async () => {
    const old = await startSession();
    trainers.items = [];

    await expect(sut.execute(old)).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('rejeita um token com assinatura inválida', async () => {
    await expect(sut.execute('lixo')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });
});