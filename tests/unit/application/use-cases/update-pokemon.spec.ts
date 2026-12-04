import { UpdatePokemonUseCase } from '@application/use-cases/updatePokemon';
import { ConflictError } from '@domain/errors/conflict-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { InMemoryPokemonRepository } from '@tests/doubles/in-memory-pokemon-repository';
import { makePokemon } from '@tests/doubles/make-pokemon';

describe('UpdatePokemonUseCase', () => {
  let pokemons: InMemoryPokemonRepository;
  let sut: UpdatePokemonUseCase;

  beforeEach(() => {
    pokemons = new InMemoryPokemonRepository();
    sut = new UpdatePokemonUseCase(pokemons);

    pokemons.items.push(
      makePokemon({ id: 'p1', name: 'pikachu' }),
      makePokemon({ id: 'p2', name: 'raichu', height: 8, weight: 300 }),
    );
  });

  it('atualiza os campos informados e persiste', async () => {
    const result = await sut.execute('p1', { height: 5, weight: 70 });

    expect(result).toMatchObject({ id: 'p1', height: 5, weight: 70 });
    expect(pokemons.items.find((p) => p.id === 'p1')).toMatchObject({
      height: 5,
      weight: 70,
    });
  });

  it('preserva os campos que não foram informados', async () => {
    const result = await sut.execute('p1', { type: ['electric', 'flying'] });

    expect(result.type).toEqual(['electric', 'flying']);
    expect(result.name).toBe('pikachu');
    expect(result.height).toBe(4);
    expect(result.weight).toBe(60);
  });

  it('renomeia para um nome que está livre', async () => {
    const result = await sut.execute('p1', { name: 'pichu' });

    expect(result.name).toBe('pichu');
  });

  it('permite mudar só a caixa do próprio nome', async () => {
    const result = await sut.execute('p1', { name: 'Pikachu' });

    expect(result.name).toBe('Pikachu');
  });

  it('lança ConflictError ao renomear para o nome de outro pokémon', async () => {
    await expect(sut.execute('p1', { name: 'raichu' })).rejects.toBeInstanceOf(
      ConflictError,
    );

    expect(pokemons.items.find((p) => p.id === 'p1')?.name).toBe('pikachu');
  });

  it('o conflito de nome ignora maiúsculas', async () => {
    await expect(sut.execute('p1', { name: 'RAICHU' })).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('não consulta o nome quando ele não muda', async () => {
    const spy = vi.spyOn(pokemons, 'findByName');

    await sut.execute('p1', { height: 5 });
    await sut.execute('p1', { name: 'PIKACHU' });

    expect(spy).not.toHaveBeenCalled();
  });

  it('lança NotFoundError se o pokémon não existe', async () => {
    await expect(sut.execute('x', { height: 1 })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('lança NotFoundError se o pokémon some entre a leitura e a escrita', async () => {
    vi.spyOn(pokemons, 'update').mockResolvedValueOnce(null);

    await expect(sut.execute('p1', { height: 5 })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});