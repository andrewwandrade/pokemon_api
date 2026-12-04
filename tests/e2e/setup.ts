import { config } from 'dotenv';
import { vi } from 'vitest';
import { FakePokeApiGateway } from '../doubles/fake-poke-api-gateway';

config({ path: '.env.test', override: true });

if (!/_test(\?|$)/.test(process.env.DATABASE_URL ?? '')) {
  throw new Error(
    `Os testes E2E só rodam em banco terminado em "_test". DATABASE_URL atual: ${process.env.DATABASE_URL}`,
  );
}

vi.mock('@infrastructure/providers/axiosPokeApiGateway', () => ({
  AxiosPokeApiGateway: FakePokeApiGateway,
}));