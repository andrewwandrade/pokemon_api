import { ListPokemonsUseCase } from '@application/use-cases/listPokemons';
import { InMemoryPokemonRepository } from '@tests/doubles/in-memory-pokemon-repository';
import { makePokemon } from '@tests/doubles/make-pokemon';

describe('ListPokemonsUseCase', () => {
  let pokemons: InMemoryPokemonRepository;
  let sut: ListPokemonsUseCase;

  beforeEach(() => {
    pokemons = new InMemoryPokemonRepository();
    sut = new ListPokemonsUseCase(pokemons);

    pokemons.items.push(
      makePokemon({ id: 'p1', name: 'pikachu', type: ['electric'] }),
      makePokemon({ id: 'p2', name: 'bulbasaur', type: ['grass', 'poison'] }),
      makePokemon({ id: 'p3', name: 'oddish', type: ['grass', 'poison'] }),
    );
  });

  it('lista todos quando nenhum tipo é informado', async () => {
    const result = await sut.execute();

    expect(result).toHaveLength(3);
  });

  it('filtra pelo tipo informado', async () => {
    const result = await sut.execute('grass');

    expect(result.map((p) => p.name).sort()).toEqual(['bulbasaur', 'oddish']);
  });

  it('o filtro ignora maiúsculas e espaços ao redor', async () => {
    const result = await sut.execute('  ELECTRIC ');

    expect(result.map((p) => p.name)).toEqual(['pikachu']);
  });

  it('devolve lista vazia quando nenhum pokémon tem o tipo', async () => {
    const result = await sut.execute('dragon');

    expect(result).toEqual([]);
  });

  it('repassa o tipo ao repositório', async () => {
    const spy = vi.spyOn(pokemons, 'findAll');

    await sut.execute('grass');

    expect(spy).toHaveBeenCalledWith('grass');
  });
});