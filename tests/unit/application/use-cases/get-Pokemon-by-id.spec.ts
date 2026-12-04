import { GetPokemonByIdUseCase } from '@application/use-cases/getPokemonById';
import { NotFoundError } from '@domain/errors/not-found-error';
import { InMemoryPokemonRepository } from '@tests/doubles/in-memory-pokemon-repository';
import { makePokemon } from '@tests/doubles/make-pokemon';

describe('GetPokemonByIdUseCase', () => {
  let pokemons: InMemoryPokemonRepository;
  let sut: GetPokemonByIdUseCase;

  beforeEach(() => {
    pokemons = new InMemoryPokemonRepository();
    sut = new GetPokemonByIdUseCase(pokemons);

    pokemons.items.push(
      makePokemon({ id: 'p1', name: 'pikachu' }),
      makePokemon({ id: 'p2', name: 'raichu' }),
    );
  });

  it('devolve o pokémon do id informado', async () => {
    const result = await sut.execute('p2');

    expect(result).toMatchObject({ id: 'p2', name: 'raichu' });
  });

  it('lança NotFoundError se o id não existe', async () => {
    await expect(sut.execute('x')).rejects.toBeInstanceOf(NotFoundError);
  });
});