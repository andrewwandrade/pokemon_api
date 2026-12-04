import { Request, Response } from 'express';
import { z } from 'zod';
import { CapturePokemonUseCase } from '@application/use-cases/capturePokemon';
import { ReleasePokemonUseCase } from '@application/use-cases/releasePokemon';
import { catchSchema, releaseSchema } from '../schemas/authSchema';

type CatchBody = z.infer<typeof catchSchema.body>;
type ReleaseParams = z.infer<typeof releaseSchema.params>;

export class MeController {
  constructor(
    private readonly capturePokemon: CapturePokemonUseCase,
    private readonly releasePokemon: ReleasePokemonUseCase,
  ) {}

  async catch(req: Request, res: Response): Promise<void> {
    const { pokemonName } = res.locals.validated.body as CatchBody;
    const capture = await this.capturePokemon.execute({
      trainerId: req.user!.id,
      pokemonName,
    });

    res.status(201).json(capture);
  }

  async release(req: Request, res: Response): Promise<void> {
    const { captureId } = res.locals.validated.params as ReleaseParams;
    await this.releasePokemon.execute({
      captureId,
      requesterId: req.user!.id,
      requesterRole: req.user!.role,
    });

    res.status(204).send();
  }
}
