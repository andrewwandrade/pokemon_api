import { LoginTrainer } from '@application/use-cases/loginTrainer';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { InMemoryTrainerRepository } from '@tests/doubles/in-memory-trainer-repository';
import { InMemoryRefreshTokenRepository } from '@tests/doubles/in-memory-refresh-token-repository';
import { FakeHashProvider } from '@tests/doubles/fake-hash-provider';
import { FakeTokenProvider } from '@tests/doubles/fake-token-provider';
import { makeTrainer } from '@tests/doubles/make-trainer';

describe('LoginTrainer', () => {
  let trainers: InMemoryTrainerRepository;
  let refreshTokens: InMemoryRefreshTokenRepository;
  let hasher: FakeHashProvider;
  let tokens: FakeTokenProvider;
  let sut: LoginTrainer;

  beforeEach(async () => {
    trainers = new InMemoryTrainerRepository();
    refreshTokens = new InMemoryRefreshTokenRepository();
    hasher = new FakeHashProvider();
    tokens = new FakeTokenProvider();
    sut = new LoginTrainer(trainers, refreshTokens, hasher, tokens);

    trainers.items.push(
      makeTrainer({
        id: 't1',
        email: 'ash@mail.com',
        passwordHash: await hasher.hash('senha123'),
      }),
    );
  });

  it('autentica com credenciais válidas e devolve os tokens', async () => {
    const result = await sut.execute({ email: 'ash@mail.com', password: 'senha123' });

    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(result.trainer.id).toBe('t1');
  });

  it('não expõe passwordHash na resposta', async () => {
    const result = await sut.execute({ email: 'ash@mail.com', password: 'senha123' });

    expect(result.trainer).not.toHaveProperty('passwordHash');
    expect(JSON.stringify(result)).not.toContain('hashed:');
  });

  it('aceita o e-mail com maiúsculas', async () => {
    const result = await sut.execute({ email: 'ASH@Mail.com', password: 'senha123' });

    expect(result.trainer.id).toBe('t1');
  });

  it('salva apenas o hash do refresh token', async () => {
    const result = await sut.execute({ email: 'ash@mail.com', password: 'senha123' });

    expect(refreshTokens.items).toHaveLength(1);
    expect(refreshTokens.items[0].trainerId).toBe('t1');
    expect(refreshTokens.items[0].tokenHash).toBe(tokens.hashToken(result.refreshToken));
    expect(refreshTokens.items[0].tokenHash).not.toBe(result.refreshToken);
  });

  it('lança UnauthorizedError com senha errada', async () => {
    await expect(
      sut.execute({ email: 'ash@mail.com', password: 'errada' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    expect(refreshTokens.items).toHaveLength(0);
  });

  it('lança UnauthorizedError se o e-mail não existe', async () => {
    await expect(
      sut.execute({ email: 'ninguem@mail.com', password: 'senha123' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });
});