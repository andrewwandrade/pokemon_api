import { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import { IHashProvider } from '@domain/providers/IHashProvider';
import { ConflictError } from '@domain/errors/conflict-error';
import { toTrainerResponse } from '@application/dtos/trainerResponseDTO';
import { RegisterTrainerDTO } from '@application/dtos/registerTrainerDTO';

export class RegisterTrainer {
  constructor(
    private readonly trainers: ITrainerRepository,
    private readonly hasher: IHashProvider,
  ) {}

  async execute({ name, email, password }: RegisterTrainerDTO) {
    const normalized = email.toLowerCase();
    if (await this.trainers.findByEmail(normalized)) {
      throw new ConflictError('Email já cadastrado');
    }
    const passwordHash = await this.hasher.hash(password);
    const trainer = await this.trainers.create({
      name,
      email: normalized,
      passwordHash,
      role: 'TRAINER',
    });
    return toTrainerResponse(trainer);
  }
}
