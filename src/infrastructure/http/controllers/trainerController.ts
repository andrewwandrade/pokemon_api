import { Request, Response } from 'express';
import { CreateTrainerUseCase } from '@application/use-cases/createTrainer';
import { GetTrainerTeamUseCase } from '@application/use-cases/getTrainerTeamUseCase';
import { listTrainersUseCase } from '@application/use-cases/listTrainers';
import { toTrainerResponse } from '@application/dtos/trainerResponseDTO';

export class TrainerController {
  constructor(
    private readonly createTrainer: CreateTrainerUseCase,
    private readonly getTrainerTeam: GetTrainerTeamUseCase,
    private readonly listTrainers: listTrainersUseCase,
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
}
