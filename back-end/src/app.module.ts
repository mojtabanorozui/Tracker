import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { SupabaseModule } from './supabase/supabase.module.js';
import { TasksModule } from './tasks/tasks.module.js';
import { GoalsModule } from './goals/goals.module.js';
import { ScreenTimeModule } from './screen-time/screen-time.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    SupabaseModule,
    TasksModule,
    GoalsModule,
    ScreenTimeModule,
  ],
})
export class AppModule {}
