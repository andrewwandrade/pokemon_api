import { CreateTrainerUseCase } from '@application/use-cases/createTrainer';
import { ConflictError } from '@domain/errors/conflict-error';
import { InMemoryTrainerRepository } from '@tests/doubles/in-memory-trainer-repository';
import { makeTrainer } from '@tests/doubles/make-trainer';
import { FakeHashProvider } from '@tests/doubles/fake-hash-provider';

describe('CreateTrainerUseCase', () => {
  let trainers: InMemoryTrainerRepository;
  let hasher: FakeHashProvider;
  let sut: CreateTrainerUseCase;

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    hasher = new FakeHashProvider();
    sut = new CreateTrainerUseCase(trainers, hasher);
  });

  it('cria o treinador sempre com a role TRAINER', async () => {
    const result = await sut.execute({
      name: 'Ash',
      email: 'ash@mail.com',
      password: 'Pikachu@123',
    });

    expect(result.id).toBeDefined();
    expect(result.name).toBe('Ash');
    expect(result.role).toBe('TRAINER');
    expect(trainers.items).toHaveLength(1);
  });

  it('salva a senha como hash, nunca em texto puro', async () => {
    await sut.execute({
      name: 'Ash',
      email: 'ash@mail.com',
      password: 'Pikachu@123',
    });

    const stored = trainers.items[0];
    expect(stored.passwordHash).not.toBe('Pikachu@123');
    expect(stored.passwordHash).toBe(await hasher.hash('Pikachu@123'));
  });

  it('lança ConflictError se o e-mail já está cadastrado', async () => {
    trainers.items.push(makeTrainer({ email: 'ash@mail.com' }));

    await expect(
      sut.execute({ name: 'Outro', email: 'ash@mail.com', password: 'Pikachu@123' }),
    ).rejects.toBeInstanceOf(ConflictError);

    expect(trainers.items).toHaveLength(1);
  });

  it('trata e-mails com maiúsculas como duplicados', async () => {
    trainers.items.push(makeTrainer({ email: 'ash@mail.com' }));

    await expect(
      sut.execute({ name: 'Outro', email: 'ASH@MAIL.COM', password: 'Pikachu@123' }),
    ).rejects.toBeInstanceOf(ConflictError);
  });
});