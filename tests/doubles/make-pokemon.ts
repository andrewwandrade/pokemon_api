import { Pokemon } from '@domain/entities/pokemon';

export function makePokemon(overrides: Partial<Pokemon> = {}): Pokemon {
  return {
    id: 'p1',
    name: 'pikachu',
    type: ['electric'],
    height: 4,
    weight: 60,
    ...overrides,
  };
}