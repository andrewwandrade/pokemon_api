import { CapturePokemonUseCase } from '@application/use-cases/capturePokemon';
import { maxActive } from '@domain/entities/capture';
import { NotFoundError } from '@domain/errors/not-found-error';
import { TeamFullError } from '@domain/errors/team-full-error';
import { InMemoryCaptureRepository } from '@tests/doubles/in-memory-capture-repository';
import { InMemoryTrainerRepository } from '@tests/doubles/in-memory-trainer-repository';
import { FakePokeApiGateway } from '@tests/doubles/fake-poke-api-gateway';
import { makeTrainer } from '@tests/doubles/make-trainer';

describe('CapturePokemonUseCase', () => {
  let trainers: InMemoryTrainerRepository;
  let captures: InMemoryCaptureRepository;
  let pokeApi: FakePokeApiGateway;
  let sut: CapturePokemonUseCase;

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    captures = new InMemoryCaptureRepository();
    pokeApi = new FakePokeApiGateway();
    sut = new CapturePokemonUseCase(trainers, captures, pokeApi);

    trainers.items.push(makeTrainer({ id: 't1' }));
  });

  it('captura um pokémon e o salva como ativo', async () => {
    const result = await sut.execute({ trainerId: 't1', pokemonName: 'pikachu' });

    expect(result.name).toBe('pikachu');
    expect(result.trainerId).toBe('t1');
    expect(result.isActive).toBe(true);
    expect(captures.items).toHaveLength(1);
  });

  it('não permite passar do limite de pokémons no time ativo', async () => {
    for (let i = 0; i < maxActive; i++) {
      await sut.execute({ trainerId: 't1', pokemonName: `mon${i}` });
    }

    await expect(
      sut.execute({ trainerId: 't1', pokemonName: 'mew' }),
    ).rejects.toBeInstanceOf(TeamFullError);

    expect(captures.items).toHaveLength(maxActive);
  });

  it('não consulta a PokéAPI quando o time está cheio', async () => {
    for (let i = 0; i < maxActive; i++) {
      await sut.execute({ trainerId: 't1', pokemonName: `mon${i}` });
    }
    pokeApi.calls = [];

    await expect(
      sut.execute({ trainerId: 't1', pokemonName: 'mew' }),
    ).rejects.toBeInstanceOf(TeamFullError);

    expect(pokeApi.calls).toHaveLength(0);
  });

  it('lança NotFoundError se o treinador não existe', async () => {
    await expect(
      sut.execute({ trainerId: 'x', pokemonName: 'pikachu' }),
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(pokeApi.calls).toHaveLength(0);
  });

  it('lança NotFoundError se o pokémon não existe na PokéAPI', async () => {
    pokeApi.unknownNames.add('missingno');

    await expect(
      sut.execute({ trainerId: 't1', pokemonName: 'missingno' }),
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(captures.items).toHaveLength(0);
  });
});