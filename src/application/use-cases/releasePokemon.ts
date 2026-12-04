import { ICaptureRepository } from '@domain/repositories/ICaptureRepository';
import { NotFoundError } from '@domain/errors/not-found-error';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { ReleasePokemonDTO } from '@application/dtos/releasePokemonDTO';

export class ReleasePokemonUseCase {
  constructor(private readonly captures: ICaptureRepository) {}

  async execute({ captureId, requesterId, requesterRole }: ReleasePokemonDTO) {
    const capture = await this.captures.findById(captureId);
    if (!capture) throw new NotFoundError('Captura não encontrada');

    const isOwner = capture.trainerId === requesterId;
    const isAdmin = requesterRole === 'ADMIN';

    if (!isOwner && !isAdmin) {
      throw new ForbiddenError('Você só pode soltar os seus próprios Pokémons');
    }

    await this.captures.delete(captureId);
  }
}
