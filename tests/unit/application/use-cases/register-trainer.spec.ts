import { RegisterTrainer } from '@application/use-cases/registerTrainer';
import { ConflictError } from '@domain/errors/conflict-error';
import { InMemoryTrainerRepository } from '@tests/doubles/in-memory-trainer-repository';
import { FakeHashProvider } from '@tests/doubles/fake-hash-provider';
import { makeTrainer } from '@tests/doubles/make-trainer';

describe('RegisterTrainer', () => {
  let trainers: InMemoryTrainerRepository;
  let hasher: FakeHashProvider;
  let sut: RegisterTrainer;

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    hasher = new FakeHashProvider();
    sut = new RegisterTrainer(trainers, hasher);
  });

  it('registra um treinador com role TRAINER e e-mail normalizado', async () => {
    const result = await sut.execute({
      name: 'Ash',
      email: 'ASH@Mail.com',
      password: 'senha123',
    });

    expect(result.email).toBe('ash@mail.com');
    expect(result.role).toBe('TRAINER');
    expect(trainers.items).toHaveLength(1);
  });

  it('salva a senha como hash, nunca em texto puro', async () => {
    await sut.execute({ name: 'Ash', email: 'ash@mail.com', password: 'senha123' });

    expect(trainers.items[0].passwordHash).not.toBe('senha123');
    expect(trainers.items[0].passwordHash).toBe(await hasher.hash('senha123'));
  });

  it('não expõe passwordHash na resposta', async () => {
    const result = await sut.execute({
      name: 'Ash',
      email: 'ash@mail.com',
      password: 'senha123',
    });

    expect(result).not.toHaveProperty('passwordHash');
    expect(JSON.stringify(result)).not.toContain('hashed:');
  });

  it('lança ConflictError se o e-mail já está cadastrado', async () => {
    trainers.items.push(makeTrainer({ email: 'ash@mail.com' }));

    await expect(
      sut.execute({ name: 'Outro', email: 'ash@mail.com', password: 'senha123' }),
    ).rejects.toBeInstanceOf(ConflictError);

    expect(trainers.items).toHaveLength(1);
  });

  it('trata e-mails com maiúsculas como duplicados', async () => {
    trainers.items.push(makeTrainer({ email: 'ash@mail.com' }));

    await expect(
      sut.execute({ name: 'Outro', email: 'ASH@MAIL.COM', password: 'senha123' }),
    ).rejects.toBeInstanceOf(ConflictError);
  });
});