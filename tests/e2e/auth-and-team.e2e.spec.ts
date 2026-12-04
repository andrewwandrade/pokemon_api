import request from 'supertest';
import { createApp } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from './helpers/reset-database';
import { makeApi } from './helpers/api';

const app = createApp();

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

const user = { name: 'Ash', email: 'ash@pallet.com', password: 'Pikachu@123' };

const { registerAndLogin, catchPokemon } = makeApi(app);

describe('fluxo principal', () => {
  it('register -> login -> catch -> list', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send(user);
    expect(reg.status).toBe(201);
    expect(reg.body.email).toBe(user.email);
    expect(reg.body).not.toHaveProperty('password');
    expect(reg.body).not.toHaveProperty('passwordHash');

    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: user.email, password: user.password });
    expect(login.status).toBe(200);
    expect(login.body.accessToken).toBeTruthy();
    expect(login.body.refreshToken).toBeTruthy();
    expect(JSON.stringify(login.body)).not.toContain('passwordHash');

    const catchRes = await catchPokemon(login.body.accessToken, 'pikachu');
    expect(catchRes.status).toBe(201);
    expect(catchRes.body.name).toBe('pikachu');
    expect(catchRes.body.trainerId).toBe(reg.body.id);

    const team = await request(app)
      .get(`/api/v1/trainers/${reg.body.id}/team`)
      .set('Authorization', `Bearer ${login.body.accessToken}`);
    expect(team.status).toBe(200);
    expect(team.body).toHaveLength(1);
    expect(team.body[0].name).toBe('pikachu');
  });
});

describe('autenticação', () => {
  it('rejeita catch sem token (401)', async () => {
    const res = await request(app)
      .post('/api/v1/me/team/catch')
      .send({ pokemonName: 'pikachu' });

    expect(res.status).toBe(401);
  });

  it('rejeita catch com token inválido (401)', async () => {
    const res = await catchPokemon('token-invalido', 'pikachu');

    expect(res.status).toBe(401);
  });

  it('rejeita login com senha errada (401)', async () => {
    await request(app).post('/api/v1/auth/register').send(user);

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: user.email, password: 'Errada@123' });

    expect(res.status).toBe(401);
    expect(res.body).not.toHaveProperty('accessToken');
  });

  it('rejeita e-mail duplicado no registro (409)', async () => {
    await request(app).post('/api/v1/auth/register').send(user);

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...user, name: 'Outro' });

    expect(res.status).toBe(409);
  });
});

describe('time ativo', () => {
  it('rejeita o 7º pokémon (422)', async () => {
    const { id, token } = await registerAndLogin();

    for (let i = 0; i < 6; i++) {
      const res = await catchPokemon(token, `mon${i}`);
      expect(res.status).toBe(201);
    }

    const seventh = await catchPokemon(token, 'mew');
    expect(seventh.status).toBe(422);
    expect(seventh.body.message).toBe(
      'O time ativo do treinador já possui 6 Pokémons',
    );

    const team = await request(app)
      .get(`/api/v1/trainers/${id}/team`)
      .set('Authorization', `Bearer ${token}`);
    expect(team.body).toHaveLength(6);
  });

  it('retorna 404 para um pokémon que não existe (fake ativo)', async () => {
    const { token } = await registerAndLogin();

    const res = await catchPokemon(token, 'missingno');

    expect(res.status).toBe(404);
  });
});

describe('validação de payload', () => {
  it('rejeita catch com pokemonName vazio (400)', async () => {
    const { token } = await registerAndLogin();

    const res = await catchPokemon(token, '');

    expect(res.status).toBe(400);
  });

  it('rejeita catch com campo extra (400, schema strict)', async () => {
    const { token } = await registerAndLogin();

    const res = await request(app)
      .post('/api/v1/me/team/catch')
      .set('Authorization', `Bearer ${token}`)
      .send({ pokemonName: 'pikachu', role: 'ADMIN' });

    expect(res.status).toBe(400);
  });

  it('rejeita registro com senha fraca (400)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...user, password: 'fraca' });

    expect(res.status).toBe(400);
  });

  it('rejeita registro com role no body (400, evita escalada de privilégio)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...user, role: 'ADMIN' });

    expect(res.status).toBe(400);
  });
});