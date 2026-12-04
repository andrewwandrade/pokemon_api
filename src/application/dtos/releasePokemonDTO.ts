import { Role } from '@domain/entities/trainer';

export interface ReleasePokemonDTO {
  captureId: string;
  requesterId: string;
  requesterRole: Role;
}
