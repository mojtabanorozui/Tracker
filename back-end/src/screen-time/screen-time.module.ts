import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module.js';
import { ScreenTimeController } from './screen-time.controller.js';
import { ScreenTimeService } from './screen-time.service.js';

@Module({
  imports: [SupabaseModule],
  controllers: [ScreenTimeController],
  providers: [ScreenTimeService],
})
export class ScreenTimeModule {}
