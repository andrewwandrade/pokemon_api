import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from './helpers/reset-database';
import { makeApi } from './helpers/api';

const app = createApp();
const { registerAndLogin, registerWithRole, changeRole } = makeApi(app);

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

const ashData = { name: 'Ash', email: 'ash@pallet.com' };
const oakData = { name: 'Oak', email: 'oak@pallet.com' };

async function roleInDb(id: string) {
  const row = await prisma.trainer.findUnique({ where: { id } });
  return row?.role;
}

describe('PATCH /trainers/:id/role', () => {
  describe('como ADMIN', () => {
    it('promove um treinador a GYM_LEADER (200) e persiste no banco', async () => {
      const oak = await registerWithRole('ADMIN', oakData);
      const ash = await registerAndLogin(ashData);

      const res = await changeRole(oak.token, ash.id, 'GYM_LEADER');

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(ash.id);
      expect(res.body.role).toBe('GYM_LEADER');
      expect(res.body).not.toHaveProperty('passwordHash');
      expect(await roleInDb(ash.id)).toBe('GYM_LEADER');
    });

    it('rebaixa outro ADMIN (200)', async () => {
      const oak = await registerWithRole('ADMIN', oakData);
      const ash = await registerWithRole('ADMIN', ashData);

      const res = await changeRole(oak.token, ash.id, 'TRAINER');

      expect(res.status).toBe(200);
      expect(await roleInDb(ash.id)).toBe('TRAINER');
    });

    it('é idempotente quando a role já é a pedida (200)', async () => {
      const oak = await registerWithRole('ADMIN', oakData);
      const ash = await registerAndLogin(ashData);

      const res = await changeRole(oak.token, ash.id, 'TRAINER');

      expect(res.status).toBe(200);
      expect(res.body.role).toBe('TRAINER');
    });

    it('não pode rebaixar a si mesmo (403) e continua ADMIN', async () => {
      const oak = await registerWithRole('ADMIN', oakData);

      const res = await changeRole(oak.token, oak.id, 'TRAINER');

      expect(res.status).toBe(403);
      expect(res.body.message).toBe(
        'Você não pode remover o seu próprio papel de administrador',
      );
      expect(await roleInDb(oak.id)).toBe('ADMIN');
    });

    it('definir a si mesmo como ADMIN não muda nada (200)', async () => {
      const oak = await registerWithRole('ADMIN', oakData);

      const res = await changeRole(oak.token, oak.id, 'ADMIN');

      expect(res.status).toBe(200);
      expect(res.body.role).toBe('ADMIN');
    });

    it('retorna 404 para um treinador que não existe', async () => {
      const oak = await registerWithRole('ADMIN', oakData);

      const res = await changeRole(oak.token, randomUUID(), 'GYM_LEADER');

      expect(res.status).toBe(404);
    });
  });

  describe('sem permissão', () => {
    it('TRAINER não troca roles (403) e nada muda no banco', async () => {
      const ash = await registerAndLogin(ashData);
      const misty = await registerAndLogin({
        name: 'Misty',
        email: 'misty@cerulean.com',
      });

      const res = await changeRole(ash.token, misty.id, 'ADMIN');

      expect(res.status).toBe(403);
      expect(await roleInDb(misty.id)).toBe('TRAINER');
    });

    it('TRAINER não consegue se promover a ADMIN (403)', async () => {
      const ash = await registerAndLogin(ashData);

      const res = await changeRole(ash.token, ash.id, 'ADMIN');

      expect(res.status).toBe(403);
      expect(await roleInDb(ash.id)).toBe('TRAINER');
    });

    it('GYM_LEADER também não troca roles (403)', async () => {
      const brock = await registerWithRole('GYM_LEADER', {
        name: 'Brock',
        email: 'brock@pewter.com',
      });
      const ash = await registerAndLogin(ashData);

      const res = await changeRole(brock.token, ash.id, 'GYM_LEADER');

      expect(res.status).toBe(403);
      expect(await roleInDb(ash.id)).toBe('TRAINER');
    });

    it('retorna 401 sem token', async () => {
      const res = await request(app)
        .patch(`/api/v1/trainers/${randomUUID()}/role`)
        .send({ role: 'ADMIN' });

      expect(res.status).toBe(401);
    });

    it('retorna 401 com token inválido', async () => {
      const res = await changeRole('token-invalido', randomUUID(), 'ADMIN');

      expect(res.status).toBe(401);
    });

    it('a autorização vem antes da validação: não-admin com body inválido recebe 403', async () => {
      const ash = await registerAndLogin(ashData);

      const res = await changeRole(ash.token, ash.id, 'SUPERUSER');

      expect(res.status).toBe(403);
    });
  });

  describe('validação (como ADMIN)', () => {
    it('rejeita role fora do enum (400) apontando o campo', async () => {
      const oak = await registerWithRole('ADMIN', oakData);
      const ash = await registerAndLogin(ashData);

      const res = await changeRole(oak.token, ash.id, 'SUPERUSER');

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Dados de entrada inválidos');
      expect(res.body.details[0].field).toBe('role');
    });

    it('rejeita id que não é UUID (400)', async () => {
      const oak = await registerWithRole('ADMIN', oakData);

      const res = await changeRole(oak.token, 'nao-e-uuid', 'GYM_LEADER');

      expect(res.status).toBe(400);
    });

    it('rejeita body sem role (400)', async () => {
      const oak = await registerWithRole('ADMIN', oakData);
      const ash = await registerAndLogin(ashData);

      const res = await request(app)
        .patch(`/api/v1/trainers/${ash.id}/role`)
        .set('Authorization', `Bearer ${oak.token}`)
        .send({});

      expect(res.status).toBe(400);
    });

    it('rejeita campo extra no body (400, schema strict)', async () => {
      const oak = await registerWithRole('ADMIN', oakData);
      const ash = await registerAndLogin(ashData);

      const res = await request(app)
        .patch(`/api/v1/trainers/${ash.id}/role`)
        .set('Authorization', `Bearer ${oak.token}`)
        .send({ role: 'GYM_LEADER', name: 'Hacker' });

      expect(res.status).toBe(400);
      expect(await roleInDb(ash.id)).toBe('TRAINER');
    });
  });

  describe('propagação da role', () => {
    it('o token antigo mantém a role antiga, e o refresh traz a role nova do banco', async () => {
      const oak = await registerAndLogin(oakData);
      const ash = await registerAndLogin(ashData);
      await prisma.trainer.update({
        where: { id: oak.id },
        data: { role: 'ADMIN' },
      });

      const before = await changeRole(oak.token, ash.id, 'GYM_LEADER');
      expect(before.status).toBe(403);

      const refreshed = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: oak.refreshToken });
      expect(refreshed.status).toBe(200);

      const after = await changeRole(
        refreshed.body.accessToken,
        ash.id,
        'GYM_LEADER',
      );
      expect(after.status).toBe(200);
    });

    it('um ADMIN recém-promovido pela API já pode promover outros após novo login', async () => {
      const root = await registerWithRole('ADMIN', oakData);
      const ash = await registerAndLogin(ashData);
      const misty = await registerAndLogin({
        name: 'Misty',
        email: 'misty@cerulean.com',
      });

      await changeRole(root.token, ash.id, 'ADMIN');
      const ashAdmin = await makeApi(app).login(ashData.email, 'Pikachu@123');

      const res = await changeRole(ashAdmin.token, misty.id, 'GYM_LEADER');

      expect(res.status).toBe(200);
      expect(await roleInDb(misty.id)).toBe('GYM_LEADER');
    });
  });
});