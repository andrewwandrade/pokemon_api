import request from 'supertest';
import { createApp } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from './helpers/reset-database';
import { makeApi } from './helpers/api';

const app = createApp();
const { registerAndLogin } = makeApi(app);

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

function refresh(refreshToken: string) {
  return request(app).post('/api/v1/auth/refresh').send({ refreshToken });
}

describe('POST /auth/refresh', () => {
  it('troca o refresh token por um novo par (200)', async () => {
    const { refreshToken } = await registerAndLogin();

    const res = await refresh(refreshToken);

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.refreshToken).toBeTruthy();
    expect(res.body.refreshToken).not.toBe(refreshToken);
  });

  it('rotação: o token antigo deixa de valer (401)', async () => {
    const { refreshToken } = await registerAndLogin();

    await refresh(refreshToken);
    const reuse = await refresh(refreshToken);

    expect(reuse.status).toBe(401);
  });

  it('reuso do token antigo também derruba o token novo (401)', async () => {
    const { refreshToken } = await registerAndLogin();

    const rotated = await refresh(refreshToken);
    await refresh(refreshToken);

    const res = await refresh(rotated.body.refreshToken);
    expect(res.status).toBe(401);
  });

  it('rejeita um token com assinatura inválida (401)', async () => {
    const res = await refresh('lixo.lixo.lixo');

    expect(res.status).toBe(401);
  });

  it('rejeita body sem refreshToken (400)', async () => {
    const res = await request(app).post('/api/v1/auth/refresh').send({});

    expect(res.status).toBe(400);
  });
});