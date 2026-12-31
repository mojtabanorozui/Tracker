import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';

import { SupabaseService } from '../supabase/supabase.service.js';
import { CreateScreenTimeDto } from './dto/create-screen-time.dto.js';
import { UpdateScreenTimeDto } from './dto/update-screen-time.dto.js';

@Injectable()
export class ScreenTimeService {
  constructor(private supabaseService: SupabaseService) {}

  async create(userId: string, dto: CreateScreenTimeDto, token: string) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('screen_time')
      .insert({
        user_id: userId,
        app_name: dto.app_name,
        duration: dto.duration,
      })
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async findAll(userId: string, token: string) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('screen_time')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateScreenTimeDto,
    token: string,
  ) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('screen_time')
      .update(dto)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    if (!data) {
      throw new NotFoundException('Screen time record not found');
    }

    return data;
  }

  async remove(id: string, userId: string, token: string) {
    const supabase = this.supabaseService.getUserClient(token);

    const { data, error } = await supabase
      .from('screen_time')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    if (!data) {
      throw new NotFoundException('Screen time record not found');
    }

    return data;
  }
}
