import { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import { Trainer } from '@domain/entities/trainer';
import { CreateTrainerDTO } from '@application/dtos/createTrainerDTO';
import { ConflictError } from '@domain/errors/conflict-error';
import { IHashProvider } from '@domain/providers/IHashProvider';

export class CreateTrainerUseCase {
  constructor(
    private readonly trainers: ITrainerRepository,
    private readonly hasher: IHashProvider,
  ) {}

  async execute(data: CreateTrainerDTO): Promise<Trainer> {
    const exists = await this.trainers.findByEmail(data.email);
    if (exists)
      throw new ConflictError('Já existe um treinador com esse e-mail');

    const passwordHash = await this.hasher.hash(data.password);

    return this.trainers.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: 'TRAINER',
    });
  }
}
