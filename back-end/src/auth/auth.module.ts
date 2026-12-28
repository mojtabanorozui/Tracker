import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
// Import the module that provides our Supabase service
import { SupabaseAuthGuard } from '../guards/supabase-auth.guard.js';
import { SupabaseModule } from '../supabase/supabase.module.js';
@Module({
  imports: [SupabaseModule],
  controllers: [AuthController],
  providers: [AuthService, SupabaseAuthGuard],
})
export class AuthModule {}
