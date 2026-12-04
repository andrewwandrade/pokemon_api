import { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import { IRefreshTokenRepository } from '@domain/repositories/IRefreshTokenRepository';
import { IHashProvider } from '@domain/providers/IHashProvider';
import { ITokenProvider } from '@domain/providers/ITokenProvider';
import { LoginDTO } from '@application/dtos/loginDTO';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { toTrainerResponse } from '@application/dtos/trainerResponseDTO';

export class LoginTrainer {
  constructor(
    private readonly trainers: ITrainerRepository,
    private readonly refreshTokens: IRefreshTokenRepository,
    private readonly hasher: IHashProvider,
    private readonly tokens: ITokenProvider,
  ) {}

  async execute({ email, password }: LoginDTO) {
    const trainer = await this.trainers.findByEmail(email.toLowerCase());
    const valid =
      trainer && (await this.hasher.compare(password, trainer.passwordHash));
    if (!trainer || !valid)
      throw new UnauthorizedError('Credenciais inválidas');

    const payload = { sub: trainer.id, role: trainer.role };
    const accessToken = this.tokens.generateAccessToken(payload);
    const refreshToken = this.tokens.generateRefreshToken(payload);

    await this.refreshTokens.save({
      tokenHash: this.tokens.hashToken(refreshToken),
      trainerId: trainer.id,
      expiresAt: this.tokens.getExpiration(refreshToken),
    });

    return { trainer: toTrainerResponse(trainer), accessToken, refreshToken };
  }
}
