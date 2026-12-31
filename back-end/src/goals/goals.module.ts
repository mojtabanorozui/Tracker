import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module.js';
import { GoalsController } from './goals.controller.js';
import { GoalsService } from './goals.service.js';

@Module({
  imports: [SupabaseModule],
  controllers: [GoalsController],
  providers: [GoalsService],
})
export class GoalsModule {}
