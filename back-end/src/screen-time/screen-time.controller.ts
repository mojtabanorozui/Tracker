import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';
import { SupabaseAuthGuard } from '../guards/supabase-auth.guard.js';
import { CreateScreenTimeDto } from './dto/create-screen-time.dto.js';
import { UpdateScreenTimeDto } from './dto/update-screen-time.dto.js';
import { ScreenTimeService } from './screen-time.service.js';

@Controller('screen-time')
@UseGuards(SupabaseAuthGuard)
export class ScreenTimeController {
  constructor(private screenTimeService: ScreenTimeService) {}

  private getToken(request: Request): string {
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Missing token');
    }

    return token;
  }

  @Post()
  create(@Body() dto: CreateScreenTimeDto, @Req() request: Request) {
    return this.screenTimeService.create(
      request.user!.id,
      dto,
      this.getToken(request),
    );
  }

  @Get()
  findAll(@Req() request: Request) {
    return this.screenTimeService.findAll(
      request.user!.id,
      this.getToken(request),
    );
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateScreenTimeDto,
    @Req() request: Request,
  ) {
    return this.screenTimeService.update(
      id,
      request.user!.id,
      dto,
      this.getToken(request),
    );
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() request: Request) {
    return this.screenTimeService.remove(
      id,
      request.user!.id,
      this.getToken(request),
    );
  }
}
