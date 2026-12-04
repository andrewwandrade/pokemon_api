import { DeletePokemonUseCase } from '@application/use-cases/deletePokemon';
import { NotFoundError } from '@domain/errors/not-found-error';
import { InMemoryPokemonRepository } from '@tests/doubles/in-memory-pokemon-repository';
import { makePokemon } from '@tests/doubles/make-pokemon';

describe('DeletePokemonUseCase', () => {
  let pokemons: InMemoryPokemonRepository;
  let sut: DeletePokemonUseCase;

  beforeEach(() => {
    pokemons = new InMemoryPokemonRepository();
    sut = new DeletePokemonUseCase(pokemons);

    pokemons.items.push(
      makePokemon({ id: 'p1', name: 'pikachu' }),
      makePokemon({ id: 'p2', name: 'raichu' }),
    );
  });

  it('remove o pokémon pedido e preserva os demais', async () => {
    await sut.execute('p1');

    expect(pokemons.items.map((p) => p.id)).toEqual(['p2']);
  });

  it('lança NotFoundError se o pokémon não existe', async () => {
    await expect(sut.execute('x')).rejects.toBeInstanceOf(NotFoundError);

    expect(pokemons.items).toHaveLength(2);
  });
});