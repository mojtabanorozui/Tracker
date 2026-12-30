import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

@Injectable()
export class TasksService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async createTask(userId: string, dto: CreateTaskDto, token: string) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: userId,
        title: dto.title,
      })
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }
  async getTask(userId: string, token: string) {
    const supabase = this.supabaseService.getUserClient(token);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }
  async updateTask(
    id: string,
    userId: string,
    dto: UpdateTaskDto,
    token: string,
  ) {
    const supabase = this.supabaseService.getUserClient(token);
    const { data, error } = await supabase
      .from('tasks')
      .update(dto)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) {
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }
  async deleteTask(id: string, userId: string, token: string) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException(error.message);
    }

    return data;
  }
}
