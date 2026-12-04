import { MeController } from '@infrastructure/http/controllers/meController';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prisma-trainer-repository';
import { PrismaCaptureRepository } from '@infrastructure/database/prisma/prisma-capture-repository';
import { AxiosPokeApiGateway } from '@infrastructure/providers/axiosPokeApiGateway';
import { prisma } from '@infrastructure/database/prisma/client';
import { CapturePokemonUseCase } from '@application/use-cases/capturePokemon';
import { ReleasePokemonUseCase } from '@application/use-cases/releasePokemon';

export const makeMeController = (): MeController => {
  const trainerRepository = new PrismaTrainerRepository(prisma);
  const captureRepository = new PrismaCaptureRepository(prisma);
  const pokeApiGateway = new AxiosPokeApiGateway();

  const capturePokemon = new CapturePokemonUseCase(
    trainerRepository,
    captureRepository,
    pokeApiGateway,
  );
  const releasePokemon = new ReleasePokemonUseCase(captureRepository);

  return new MeController(capturePokemon, releasePokemon);
};
