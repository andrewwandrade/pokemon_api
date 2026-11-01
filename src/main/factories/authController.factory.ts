import { AuthController } from '@infrastructure/http/controllers/authController';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prisma-trainer-repository';
import { PrismaRefreshTokenRepository } from '@infrastructure/database/prisma/prisma-refresh-token-repository';
import { BcryptHashProvider } from '@infrastructure/providers/bcryptHashProvider';
import { JwtTokenProvider } from '@infrastructure/providers/jwtTokenProvider';
import { prisma } from '@infrastructure/database/prisma/client';
import { RegisterTrainer } from '@application/use-cases/registerTrainer';
import { LoginTrainer } from '@application/use-cases/loginTrainer';
import { RefreshTokenUseCase } from '@application/use-cases/refreshAccessToken';

export const makeAuthController = (): AuthController => {
  const trainerRepository = new PrismaTrainerRepository(prisma);
  const refreshTokenRepository = new PrismaRefreshTokenRepository(prisma);
  const hashProvider = new BcryptHashProvider();
  const tokenProvider = new JwtTokenProvider();

  const registerTrainer = new RegisterTrainer(trainerRepository, hashProvider);
  
  const loginTrainer = new LoginTrainer(
    trainerRepository,
    refreshTokenRepository,
    hashProvider,
    tokenProvider,
  );

  const refreshAccessToken = new RefreshTokenUseCase(
      tokenProvider,
      refreshTokenRepository,
      trainerRepository, 
  );

  return new AuthController(registerTrainer, loginTrainer, refreshAccessToken);
};