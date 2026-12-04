import { z } from 'zod';
import { Request, Response } from 'express';
import { CreateTrainerUseCase } from '@application/use-cases/createTrainer';
import { GetTrainerTeamUseCase } from '@application/use-cases/getTrainerTeamUseCase';
import { listTrainersUseCase } from '@application/use-cases/listTrainers';
import { toTrainerResponse } from '@application/dtos/trainerResponseDTO';
import { ChangeTrainerRole } from '@application/use-cases/changeTrainerRole';
import { changeRoleSchema } from '../schemas/authSchema';

type ChangeRoleParams = z.infer<typeof changeRoleSchema.params>;
type ChangeRoleBody = z.infer<typeof changeRoleSchema.body>;

export class TrainerController {
  constructor(
    private readonly createTrainer: CreateTrainerUseCase,
    private readonly getTrainerTeam: GetTrainerTeamUseCase,
    private readonly listTrainers: listTrainersUseCase,
    private readonly changeTrainerRole: ChangeTrainerRole,
  ) {}

  create = async (_req: Request, res: Response) => {
    const { name, email, password } = res.locals.validated.body;
    const trainer = await this.createTrainer.execute({ name, email, password });
    return res.status(201).json(toTrainerResponse(trainer));
  };

  team = async (_req: Request, res: Response) => {
    const { trainerId } = res.locals.validated.params;
    const team = await this.getTrainerTeam.execute(trainerId);
    return res.status(200).json(team);
  };

  list = async (_req: Request, res: Response) => {
    const trainers = await this.listTrainers.execute();
    return res.status(200).json(trainers.map(toTrainerResponse));
  };

  changeRole = async (req: Request, res: Response) => {
    const { id } = res.locals.validated.params as ChangeRoleParams;
    const { role } = res.locals.validated.body as ChangeRoleBody;
    const trainer = await this.changeTrainerRole.execute({
      requesterId: req.user!.id,
      targetId: id,
      role,
    });

    res.status(200).json(trainer);
  };
}
