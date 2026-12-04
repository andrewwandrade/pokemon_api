import { SearchPokedexUseCase } from '@application/use-cases/searchPokedex';
import { NotFoundError } from '@domain/errors/not-found-error';
import { FakePokeApiGateway } from '@tests/doubles/fake-poke-api-gateway';

describe('SearchPokedexUseCase', () => {
  let pokeApi: FakePokeApiGateway;
  let sut: SearchPokedexUseCase;

  beforeEach(() => {
    pokeApi = new FakePokeApiGateway();
    sut = new SearchPokedexUseCase(pokeApi);
  });

  it('devolve os dados do pokémon vindos do gateway', async () => {
    const result = await sut.execute('pikachu');

    expect(result).toMatchObject({
      name: 'pikachu',
      types: ['electric'],
    });
    expect(result.stats.length).toBeGreaterThan(0);
    expect(pokeApi.calls).toEqual(['pikachu']);
  });

  it('lança NotFoundError se o gateway não encontra o pokémon', async () => {
    pokeApi.unknownNames.add('missingno');

    await expect(sut.execute('missingno')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('propaga falhas do gateway sem convertê-las', async () => {
    const failure = new Error('PokéAPI fora do ar');
    vi.spyOn(pokeApi, 'findByName').mockRejectedValueOnce(failure);

    await expect(sut.execute('pikachu')).rejects.toBe(failure);
  });
});