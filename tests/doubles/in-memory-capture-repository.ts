import { randomUUID } from 'node:crypto';
import { ICaptureRepository } from '@domain/repositories/ICaptureRepository';
import { Capture, CreateCaptureData } from '@domain/entities/capture';

export class InMemoryCaptureRepository implements ICaptureRepository {
  public items: Capture[] = [];

  async create(data: CreateCaptureData): Promise<Capture> {
    const capture: Capture = {
      id: randomUUID(),
      trainerId: data.trainerId,
      pokedexId: data.pokedexId,
      name: data.name,
      imageUrl: data.imageUrl,
      types: data.types,
      stats: data.stats,
      isActive: data.isActive,
      capturedAt: new Date(),
    };
    this.items.push(capture);
    return capture;
  }

  async countActiveByTrainer(trainerId: string): Promise<number> {
    return this.items.filter((c) => c.trainerId === trainerId && c.isActive)
      .length;
  }

  async findActiveByTrainer(trainerId: string): Promise<Capture[]> {
    return this.items
      .filter((c) => c.trainerId === trainerId && c.isActive)
      .sort((a, b) => a.capturedAt.getTime() - b.capturedAt.getTime());
  }

  async findById(id: string): Promise<Capture | null> {
    return this.items.find((c) => c.id === id) ?? null;
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((c) => c.id !== id);
  }
}