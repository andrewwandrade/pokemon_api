import { listTrainersUseCase } from '@application/use-cases/listTrainers';
import { InMemoryTrainerRepository } from '@tests/doubles/in-memory-trainer-repository';
import { makeTrainer } from '@tests/doubles/make-trainer';

describe('listTrainersUseCase', () => {
  let trainers: InMemoryTrainerRepository;
  let sut: listTrainersUseCase;

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    sut = new listTrainersUseCase(trainers);
  });

  it('devolve todos os treinadores', async () => {
    trainers.items.push(
      makeTrainer({ id: 't1', email: 'ash@mail.com' }),
      makeTrainer({ id: 't2', email: 'misty@mail.com' }),
    );

    const result = await sut.execute();

    expect(result.map((t) => t.id)).toEqual(['t1', 't2']);
  });

  it('devolve lista vazia quando não há treinadores', async () => {
    const result = await sut.execute();

    expect(result).toEqual([]);
  });
});