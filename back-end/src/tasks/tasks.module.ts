import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module.js';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

@Module({
  imports: [SupabaseModule],

  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
