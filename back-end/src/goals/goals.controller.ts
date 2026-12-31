import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { SupabaseAuthGuard } from '../guards/supabase-auth.guard.js';
import { CreateGoalDto } from './dto/create-goal.dto.js';
import { UpdateGoalDto } from './dto/update-goal.dto.js';
import { GoalsService } from './goals.service.js';

@Controller('goals')
@UseGuards(SupabaseAuthGuard)
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Post()
  createGoal(
    @Req() request: Request & { user: { id: string } },
    @Body() dto: CreateGoalDto,
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Token is missing');
    }

    return this.goalsService.createGoal(request.user.id, dto, token);
  }

  @Get()
  getGoals(@Req() request: Request & { user: { id: string } }) {
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Token is missing');
    }

    return this.goalsService.getGoals(request.user.id, token);
  }

  @Patch(':id')
  updateGoal(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: Request & { user: { id: string } },
    @Body() dto: UpdateGoalDto,
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Token is missing');
    }

    return this.goalsService.updateGoal(id, request.user.id, dto, token);
  }

  @Delete(':id')
  deleteGoal(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: Request & { user: { id: string } },
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Token is missing');
    }

    return this.goalsService.deleteGoal(id, request.user.id, token);
  }
}
