import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
  @Get('tasks')
  getTasks() {
    return [
      { id: 1, title: 'Study NestJS', completed: false },
      { id: 2, title: 'Study Next.js', completed: true },
    ];
  }
}
