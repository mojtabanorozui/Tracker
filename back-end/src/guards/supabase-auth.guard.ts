import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private readonly supabaseService: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const supabase = this.supabaseService.getClient();
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('no token ');
    }
    const [scheme, token] = authHeader.trim().split(/\s+/);
    if (scheme !== 'Bearer') {
      throw new UnauthorizedException('Not Bearer');
    }
    if (!token) {
      throw new UnauthorizedException('token not valid');
    }
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      throw new UnauthorizedException('Invalid or expired token');
    }
    request.user = data.user;
    return true;
  }
}
