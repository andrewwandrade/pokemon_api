import { IPokeApiGateway } from '@domain/providers/IPokeAPIGateway';

export class FakePokeApiGateway implements IPokeApiGateway {
  public calls: string[] = [];
  public unknownNames = new Set<string>(['missingno']);
  private ids = new Map<string, number>();

  async findByName(name: string) {
    this.calls.push(name);

    if (this.unknownNames.has(name)) return null;

    if (!this.ids.has(name)) this.ids.set(name, this.ids.size + 1);

    return {
      pokedexId: this.ids.get(name)!,
      name,
      imageUrl: `https://img/${name}.png`,
      types: ['electric'],
      stats: [
        { name: 'hp', value: 35 },
        { name: 'attack', value: 55 },
      ],
    };
  }
}