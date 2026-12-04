import { Trainer } from '@domain/entities/trainer';

export function makeTrainer(overrides: Partial<Trainer> = {}): Trainer {
  return {
    id: 't1',
    name: 'Ash',
    email: 'ash@mail.com',
    passwordHash: 'hashed-password',
    role: 'TRAINER',
    createdAt: new Date(),
    ...overrides,
  };
}