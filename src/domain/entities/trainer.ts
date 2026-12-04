export type Role = 'TRAINER' | 'GYM_LEADER' | 'ADMIN';

export interface Trainer {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
}

export type CreateTrainerData = Omit<Trainer, 'id' | 'createdAt'>;
