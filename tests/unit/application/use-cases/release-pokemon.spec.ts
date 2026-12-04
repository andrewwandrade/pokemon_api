import { ReleasePokemonUseCase } from '@application/use-cases/releasePokemon';
import { Capture } from '@domain/entities/capture';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { InMemoryCaptureRepository } from '@tests/doubles/in-memory-capture-repository';
import { makeCapture } from '@tests/doubles/make-capture';

describe('ReleasePokemonUseCase', () => {
  let captures: InMemoryCaptureRepository;
  let sut: ReleasePokemonUseCase;

  beforeEach(() => {
    captures = new InMemoryCaptureRepository();
    sut = new ReleasePokemonUseCase(captures);

    captures.items.push(makeCapture({ id: 'c1', trainerId: 't1' }));
  });

  it('permite que o dono solte o próprio pokémon', async () => {
    await sut.execute({
      captureId: 'c1',
      requesterId: 't1',
      requesterRole: 'TRAINER',
    });

    expect(captures.items).toHaveLength(0);
  });

  it('não permite soltar o pokémon de outro treinador', async () => {
    await expect(
      sut.execute({
        captureId: 'c1',
        requesterId: 't2',
        requesterRole: 'TRAINER',
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);

    expect(captures.items).toHaveLength(1);
  });

  it('informa a mensagem de permissão ao negar', async () => {
    await expect(
      sut.execute({
        captureId: 'c1',
        requesterId: 't2',
        requesterRole: 'TRAINER',
      }),
    ).rejects.toThrow('Você só pode soltar os seus próprios Pokémons');
  });

  it('permite que um ADMIN solte o pokémon de qualquer treinador', async () => {
    await sut.execute({
      captureId: 'c1',
      requesterId: 'admin-1',
      requesterRole: 'ADMIN',
    });

    expect(captures.items).toHaveLength(0);
  });

  it('lança NotFoundError se a captura não existe', async () => {
    await expect(
      sut.execute({
        captureId: 'inexistente',
        requesterId: 't1',
        requesterRole: 'TRAINER',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(captures.items).toHaveLength(1);
  });

  it('só remove a captura pedida, preservando as demais', async () => {
    captures.items.push(makeCapture({ id: 'c2', trainerId: 't1' }));

    await sut.execute({
      captureId: 'c1',
      requesterId: 't1',
      requesterRole: 'TRAINER',
    });

    expect(captures.items.map((c) => c.id)).toEqual(['c2']);
  });
});