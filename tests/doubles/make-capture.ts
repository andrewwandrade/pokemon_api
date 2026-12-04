import { Capture } from '@domain/entities/capture';

export function makeCapture(overrides: Partial<Capture> = {}): Capture {
  return {
    id: 'c1',
    trainerId: 't1',
    pokedexId: 25,
    name: 'pikachu',
    imageUrl: 'https://img/pikachu.png',
    types: ['electric'],
    stats: [],
    isActive: true,
    capturedAt: new Date(),
    ...overrides,
  };
}