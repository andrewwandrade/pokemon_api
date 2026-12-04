import { ChangeTrainerRole } from '@application/use-cases/changeTrainerRole';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { InMemoryTrainerRepository } from '@tests/doubles/in-memory-trainer-repository';
import { makeTrainer } from '@tests/doubles/make-trainer';

describe('ChangeTrainerRole', () => {
  let trainers: InMemoryTrainerRepository;
  let sut: ChangeTrainerRole;

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    sut = new ChangeTrainerRole(trainers);

    trainers.items.push(
      makeTrainer({ id: 'admin', email: 'admin@mail.com', role: 'ADMIN' }),
      makeTrainer({ id: 't1', email: 'ash@mail.com', role: 'TRAINER' }),
    );
  });

  it('altera a role do treinador alvo', async () => {
    const result = await sut.execute({
      requesterId: 'admin',
      targetId: 't1',
      role: 'GYM_LEADER',
    });

    expect(result.role).toBe('GYM_LEADER');
    expect(trainers.items.find((t) => t.id === 't1')?.role).toBe('GYM_LEADER');
  });

  it('não expõe passwordHash na resposta', async () => {
    const result = await sut.execute({
      requesterId: 'admin',
      targetId: 't1',
      role: 'GYM_LEADER',
    });

    expect(result).not.toHaveProperty('passwordHash');
  });

  it('impede o admin de remover o próprio papel', async () => {
    await expect(
      sut.execute({ requesterId: 'admin', targetId: 'admin', role: 'TRAINER' }),
    ).rejects.toBeInstanceOf(ForbiddenError);

    expect(trainers.items.find((t) => t.id === 'admin')?.role).toBe('ADMIN');
  });

  it('permite o admin "definir" a si mesmo como ADMIN, sem escrever', async () => {
    const spy = vi.spyOn(trainers, 'updateRole');

    const result = await sut.execute({
      requesterId: 'admin',
      targetId: 'admin',
      role: 'ADMIN',
    });

    expect(result.role).toBe('ADMIN');
    expect(spy).not.toHaveBeenCalled();
  });

  it('não escreve no repositório quando a role já é a pedida', async () => {
    const spy = vi.spyOn(trainers, 'updateRole');

    await sut.execute({ requesterId: 'admin', targetId: 't1', role: 'TRAINER' });

    expect(spy).not.toHaveBeenCalled();
  });

  it('lança NotFoundError se o alvo não existe', async () => {
    await expect(
      sut.execute({ requesterId: 'admin', targetId: 'x', role: 'GYM_LEADER' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});