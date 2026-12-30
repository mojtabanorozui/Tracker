import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';

import { Param, ParseUUIDPipe, Patch } from '@nestjs/common';
import type { Request } from 'express';
import { SupabaseAuthGuard } from '../guards/supabase-auth.guard.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { TasksService } from './tasks.service.js';

@Controller('tasks')
@UseGuards(SupabaseAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  createTask(
    @Req() request: Request & { user: { id: string } },
    @Body() dto: CreateTaskDto,
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Token is missing');
    }

    return this.tasksService.createTask(request.user.id, dto, token);
  }
  @Get()
  getTasks(@Req() request: Request & { user: { id: string } }) {
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Token is missing');
    }

    return this.tasksService.getTask(request.user.id, token);
  }
  @Patch(':id')
  updateTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: Request & { user: { id: string } },
    @Body() dto: UpdateTaskDto,
  ) {
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Token is missing');
    }

    return this.tasksService.updateTask(id, request.user.id, dto, token);
  }
  @Delete(':id')
  async deleteTask(@Param('id') id: string, @Req() request: Request) {
    const token = request.headers.authorization?.split(' ')[1];

    return this.tasksService.deleteTask(id, request.user!.id, token!);
  }
}
