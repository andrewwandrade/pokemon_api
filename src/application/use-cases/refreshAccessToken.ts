import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { IRefreshTokenRepository } from '@domain/repositories/IRefreshTokenRepository';
import { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import { ITokenProvider } from '@domain/providers/ITokenProvider';

export class RefreshTokenUseCase {
    constructor(
    private readonly tokens: ITokenProvider,
    private readonly refreshTokens: IRefreshTokenRepository,
    private readonly trainers: ITrainerRepository,
    ) {}

    async execute(refreshToken: string) {
        const payload = this.tokens.verifyRefreshToken(refreshToken);
        const stored = await this.refreshTokens.findByHash(this.tokens.hashToken(refreshToken));

        if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
        //Possível reuso de token: derruba todas as sessões
            if (stored) await this.refreshTokens.revokeAllByTrainer(stored.trainerId);
            throw new UnauthorizedError('Refresh token inválido');
        }

        await this.refreshTokens.revoke(stored.id); //Rotação: o antigo morre

        const trainer = await this.trainers.findById(payload.sub);
        if (!trainer) throw new UnauthorizedError();

        const p = { sub: trainer.id, role: trainer.role }; //Role relida do banco
        const newRefresh = this.tokens.generateRefreshToken(p);

        await this.refreshTokens.save({
            tokenHash: this.tokens.hashToken(newRefresh),
            trainerId: trainer.id,
            expiresAt: this.tokens.getExpiration(newRefresh),
        });

        return { 
            accessToken: this.tokens.generateAccessToken(p), 
            refreshToken: newRefresh 
        };
    }

}