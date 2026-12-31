import { Test, TestingModule } from '@nestjs/testing';
import { ScreenTimeController } from './screen-time.controller.js';

describe('ScreenTimeController', () => {
  let controller: ScreenTimeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScreenTimeController],
    }).compile();

    controller = module.get<ScreenTimeController>(ScreenTimeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
