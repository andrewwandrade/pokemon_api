import { z } from 'zod';
import { Request, Response } from 'express';
import { RegisterTrainer } from '@application/use-cases/registerTrainer';
import { LoginTrainer } from '@application/use-cases/loginTrainer';
import { RefreshTokenUseCase } from '@application/use-cases/refreshAccessToken';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from '../schemas/authSchema';

type RegisterBody = z.infer<typeof registerSchema.body>;
type LoginBody = z.infer<typeof loginSchema.body>;
type RefreshBody = z.infer<typeof refreshSchema.body>;

export class AuthController {
  constructor(
    private readonly registerTrainer: RegisterTrainer,
    private readonly loginTrainer: LoginTrainer,
    private readonly refreshAccessToken: RefreshTokenUseCase,
  ) {}

  async register(_req: Request, res: Response): Promise<void> {
    const { name, email, password } = res.locals.validated.body as RegisterBody;
    const trainer = await this.registerTrainer.execute({
      name,
      email,
      password,
    });

    res.status(201).json(trainer);
  }

  async login(_req: Request, res: Response): Promise<void> {
    const { email, password } = res.locals.validated.body as LoginBody;
    const tokens = await this.loginTrainer.execute({ email, password });

    res.status(200).json(tokens);
  }

  async refresh(_req: Request, res: Response): Promise<void> {
    const { refreshToken } = res.locals.validated.body as RefreshBody;
    const tokens = await this.refreshAccessToken.execute(refreshToken);

    res.status(200).json(tokens);
  }
}
