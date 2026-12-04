import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from './helpers/reset-database';
import { makeApi } from './helpers/api';

const app = createApp();
const { login, registerAndLogin, catchPokemon, getTeam, release } = makeApi(app);

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('DELETE /me/team/:captureId', () => {
  it('o dono solta o próprio pokémon (204)', async () => {
    const ash = await registerAndLogin();
    const captured = await catchPokemon(ash.token, 'pikachu');

    const res = await release(ash.token, captured.body.id);

    expect(res.status).toBe(204);
    expect(res.body).toEqual({});

    const team = await getTeam(ash.token, ash.id);
    expect(team.body).toHaveLength(0);
  });

  it('outro treinador não solta o pokémon alheio (403) e a captura permanece', async () => {
    const ash = await registerAndLogin();
    const misty = await registerAndLogin({
      name: 'Misty',
      email: 'misty@cerulean.com',
    });
    const captured = await catchPokemon(ash.token, 'pikachu');

    const res = await release(misty.token, captured.body.id);

    expect(res.status).toBe(403);

    const team = await getTeam(ash.token, ash.id);
    expect(team.body).toHaveLength(1);
  });

  it('um ADMIN solta o pokémon de qualquer treinador (204)', async () => {
    const ash = await registerAndLogin();
    const oak = await registerAndLogin({
      name: 'Oak',
      email: 'oak@pallet.com',
    });
    const captured = await catchPokemon(ash.token, 'pikachu');

    await prisma.trainer.update({ where: { id: oak.id }, data: { role: 'ADMIN' } });
    const adminSession = await login(oak.email, oak.password);

    const res = await release(adminSession.token, captured.body.id);

    expect(res.status).toBe(204);
    const team = await getTeam(ash.token, ash.id);
    expect(team.body).toHaveLength(0);
  });

  it('retorna 404 para uma captura que não existe', async () => {
    const ash = await registerAndLogin();

    const res = await release(ash.token, randomUUID());

    expect(res.status).toBe(404);
  });

  it('retorna 400 para um id que não é UUID', async () => {
    const ash = await registerAndLogin();

    const res = await release(ash.token, 'nao-e-uuid');

    expect(res.status).toBe(400);
  });

  it('retorna 401 sem token', async () => {
    const res = await request(app).delete(`/api/v1/me/team/${randomUUID()}`);

    expect(res.status).toBe(401);
  });

  it('soltar um pokémon libera vaga no time cheio', async () => {
    const ash = await registerAndLogin();
    const captured = await catchPokemon(ash.token, 'mon0');
    for (let i = 1; i < 6; i++) await catchPokemon(ash.token, `mon${i}`);

    expect((await catchPokemon(ash.token, 'mew')).status).toBe(422);

    await release(ash.token, captured.body.id);

    expect((await catchPokemon(ash.token, 'mew')).status).toBe(201);
  });
});