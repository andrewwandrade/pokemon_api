import { CreatePokemonUseCase } from '@application/use-cases/createPokemon';
import { CreatePokemonDTO } from '@application/dtos/createPokemonDTO';
import { AppError } from '@domain/errors/app-error';
import { ConflictError } from '@domain/errors/conflict-error';
import { InMemoryPokemonRepository } from '@tests/doubles/in-memory-pokemon-repository';
import { makePokemon } from '@tests/doubles/make-pokemon';

const validData: CreatePokemonDTO = {
  name: 'bulbasaur',
  type: ['grass', 'poison'],
  height: 7,
  weight: 69,
};

async function getError(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Esperava que a promise fosse rejeitada');
}

describe('CreatePokemonUseCase', () => {
  let pokemons: InMemoryPokemonRepository;
  let sut: CreatePokemonUseCase;

  beforeEach(() => {
    pokemons = new InMemoryPokemonRepository();
    sut = new CreatePokemonUseCase(pokemons);
  });

  it('cria o pokémon e o persiste', async () => {
    const result = await sut.execute(validData);

    expect(result.id).toBeDefined();
    expect(result).toMatchObject(validData);
    expect(pokemons.items).toHaveLength(1);
  });

  it('lança ConflictError se já existe um pokémon com o mesmo nome', async () => {
    pokemons.items.push(makePokemon({ name: 'bulbasaur' }));

    await expect(sut.execute(validData)).rejects.toBeInstanceOf(ConflictError);

    expect(pokemons.items).toHaveLength(1);
  });

  it('a checagem de nome duplicado ignora maiúsculas', async () => {
    pokemons.items.push(makePokemon({ name: 'Bulbasaur' }));

    await expect(
      sut.execute({ ...validData, name: 'BULBASAUR' }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it.each<[string, Partial<CreatePokemonDTO>]>([
    ['name', { name: '' }],
    ['type', { type: undefined }],
    ['height', { height: undefined }],
    ['weight', { weight: undefined }],
  ])('rejeita com 400 quando falta %s', async (_campo, parcial) => {
    const data = { ...validData, ...parcial } as unknown as CreatePokemonDTO;

    const error = await getError(sut.execute(data));

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(400);
    expect(pokemons.items).toHaveLength(0);
  });
});