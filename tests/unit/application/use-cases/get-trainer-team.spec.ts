import { GetTrainerTeamUseCase } from '@application/use-cases/getTrainerTeamUseCase';
import { NotFoundError } from '@domain/errors/not-found-error';
import { InMemoryCaptureRepository } from '@tests/doubles/in-memory-capture-repository';
import { InMemoryTrainerRepository } from '@tests/doubles/in-memory-trainer-repository';
import { makeCapture } from '@tests/doubles/make-capture';
import { makeTrainer } from '@tests/doubles/make-trainer';

describe('GetTrainerTeamUseCase', () => {
  let trainers: InMemoryTrainerRepository;
  let captures: InMemoryCaptureRepository;
  let sut: GetTrainerTeamUseCase;

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    captures = new InMemoryCaptureRepository();
    sut = new GetTrainerTeamUseCase(trainers, captures);

    trainers.items.push(
      makeTrainer({ id: 't1', email: 'ash@mail.com' }),
      makeTrainer({ id: 't2', email: 'misty@mail.com' }),
    );
  });

  it('devolve o time ativo do treinador', async () => {
    captures.items.push(
      makeCapture({ id: 'c1', trainerId: 't1', name: 'pikachu' }),
      makeCapture({ id: 'c2', trainerId: 't1', name: 'bulbasaur' }),
    );

    const result = await sut.execute('t1');

    expect(result.map((c) => c.id).sort()).toEqual(['c1', 'c2']);
  });

  it('ignora capturas inativas', async () => {
    captures.items.push(
      makeCapture({ id: 'c1', trainerId: 't1', isActive: true }),
      makeCapture({ id: 'c2', trainerId: 't1', isActive: false }),
    );

    const result = await sut.execute('t1');

    expect(result.map((c) => c.id)).toEqual(['c1']);
  });

  it('não mistura capturas de outros treinadores', async () => {
    captures.items.push(
      makeCapture({ id: 'c1', trainerId: 't1' }),
      makeCapture({ id: 'c2', trainerId: 't2' }),
    );

    const result = await sut.execute('t1');

    expect(result.map((c) => c.id)).toEqual(['c1']);
  });

  it('ordena do mais antigo para o mais recente', async () => {
    captures.items.push(
      makeCapture({ id: 'novo', trainerId: 't1', capturedAt: new Date('2026-03-01') }),
      makeCapture({ id: 'antigo', trainerId: 't1', capturedAt: new Date('2026-01-01') }),
    );

    const result = await sut.execute('t1');

    expect(result.map((c) => c.id)).toEqual(['antigo', 'novo']);
  });

  it('devolve lista vazia quando o treinador não capturou nada', async () => {
    const result = await sut.execute('t1');

    expect(result).toEqual([]);
  });

  it('lança NotFoundError se o treinador não existe', async () => {
    captures.items.push(makeCapture({ trainerId: 'x' }));

    await expect(sut.execute('x')).rejects.toBeInstanceOf(NotFoundError);
  });
});