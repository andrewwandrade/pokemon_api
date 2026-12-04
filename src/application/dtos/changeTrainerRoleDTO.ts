import { Role } from '@domain/entities/trainer';

export interface ChangeTrainerRoleDTO {
  requesterId: string;
  targetId: string;
  role: Role;
}
