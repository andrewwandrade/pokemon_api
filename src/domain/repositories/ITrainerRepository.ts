import { CreateTrainerData, Trainer, Role } from '@domain/entities/trainer';

export interface ITrainerRepository {
  create(data: CreateTrainerData): Promise<Trainer>;
  findById(id: string): Promise<Trainer | null>;
  findByEmail(email: string): Promise<Trainer | null>;
  findAll(): Promise<Trainer[]>;
  updateRole(id: string, role: Role): Promise<Trainer>;
}
