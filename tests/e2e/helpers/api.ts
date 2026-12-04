import request from 'supertest';
import type { Express } from 'express';
import { prisma } from '@infrastructure/database/prisma/client';

const defaultUser = {
  name: 'Ash',
  email: 'ash@pallet.com',
  password: 'Pikachu@123',
};

export function makeApi(app: Express) {
  async function login(email: string, password: string) {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email, password });

    return {
      token: res.body.accessToken as string,
      refreshToken: res.body.refreshToken as string,
    };
  }

  async function registerAndLogin(overrides: Partial<typeof defaultUser> = {}) {
    const data = { ...defaultUser, ...overrides };

    const reg = await request(app).post('/api/v1/auth/register').send(data);
    const tokens = await login(data.email, data.password);

    return { id: reg.body.id as string, ...data, ...tokens };
  }

  function catchPokemon(token: string, pokemonName: string) {
    return request(app)
      .post('/api/v1/me/team/catch')
      .set('Authorization', `Bearer ${token}`)
      .send({ pokemonName });
  }

  function getTeam(token: string, trainerId: string) {
    return request(app)
      .get(`/api/v1/trainers/${trainerId}/team`)
      .set('Authorization', `Bearer ${token}`);
  }

  function release(token: string, captureId: string) {
    return request(app)
      .delete(`/api/v1/me/team/${captureId}`)
      .set('Authorization', `Bearer ${token}`);
  }

  async function registerWithRole(
    role: 'ADMIN' | 'GYM_LEADER',
    overrides: Partial<typeof defaultUser> = {},
  ) {
    const user = await registerAndLogin(overrides);
    await prisma.trainer.update({ where: { id: user.id }, data: { role } });
    const tokens = await login(user.email, user.password);

    return { ...user, ...tokens };
  }

  function changeRole(token: string, targetId: string, role: string) {
    return request(app)
      .patch(`/api/v1/trainers/${targetId}/role`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role });
  }

  return { login, registerAndLogin, registerWithRole, catchPokemon, getTeam, release, changeRole };
}