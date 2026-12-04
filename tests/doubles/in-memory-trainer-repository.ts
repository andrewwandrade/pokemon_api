import { randomUUID } from 'node:crypto';
import { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import { CreateTrainerData, Trainer, Role } from '@domain/entities/trainer';
import { ConflictError } from '@domain/errors/conflict-error';

export class InMemoryTrainerRepository implements ITrainerRepository {
  public items: Trainer[] = [];

  async create(data: CreateTrainerData): Promise<Trainer> {
    const email = data.email.trim().toLowerCase();

    if (this.items.some((t) => t.email === email)) {
      throw new ConflictError('E-mail já cadastrado');
    }

    const trainer: Trainer = {
      id: randomUUID(),
      name: data.name,
      email,
      passwordHash: data.passwordHash,
      role: data.role,
      createdAt: new Date(),
    };
    this.items.push(trainer);
    return trainer;
  }

  async findById(id: string): Promise<Trainer | null> {
    return this.items.find((t) => t.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    const normalized = email.trim().toLowerCase();
    return this.items.find((t) => t.email === normalized) ?? null;
  }

  async findAll(): Promise<Trainer[]> {
    return [...this.items];
  }

  async updateRole(id: string, role: Role): Promise<Trainer> {
    const trainer = this.items.find((t) => t.id === id);
    if (!trainer) throw new Error('Treinador não encontrado');
    trainer.role = role;
    return trainer;
  }
}