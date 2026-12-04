import { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import { toTrainerResponse } from '@application/dtos/trainerResponseDTO';
import { NotFoundError } from '@domain/errors/not-found-error';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { ChangeTrainerRoleDTO } from '@application/dtos/changeTrainerRoleDTO';

export class ChangeTrainerRole {
  constructor(private readonly trainers: ITrainerRepository) {}

  async execute({ requesterId, targetId, role }: ChangeTrainerRoleDTO) {
    if (requesterId === targetId && role !== 'ADMIN') {
      throw new ForbiddenError(
        'Você não pode remover o seu próprio papel de administrador',
      );
    }

    const target = await this.trainers.findById(targetId);
    if (!target) throw new NotFoundError('Treinador não encontrado');

    if (target.role === role) return toTrainerResponse(target);

    const updated = await this.trainers.updateRole(targetId, role);
    return toTrainerResponse(updated);
  }
}
