import { Trainer } from '@domain/entities/trainer';

export interface TrainerResponseDTO {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
}

export const toTrainerResponse = (t: Trainer): TrainerResponseDTO => ({
  id: t.id,
  name: t.name,
  email: t.email,
  role: t.role,
  createdAt: t.createdAt,
});
