import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

import { SupabaseService } from '../supabase/supabase.service.js';
import { CreateGoalDto } from './dto/create-goal.dto.js';
import { UpdateGoalDto } from './dto/update-goal.dto.js';

@Injectable()
export class GoalsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async createGoal(userId: string, dto: CreateGoalDto, token: string) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('goals')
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

  async getGoals(userId: string, token: string) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async updateGoal(
    id: string,
    userId: string,
    dto: UpdateGoalDto,
    token: string,
  ) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('goals')
      .update(dto)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new BadRequestException(error.message);
    }

    return data;
  }

  async deleteGoal(id: string, userId: string, token: string) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('goals')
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
