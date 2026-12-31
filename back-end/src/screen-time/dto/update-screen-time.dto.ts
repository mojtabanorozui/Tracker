import { PartialType } from '@nestjs/mapped-types';
import { CreateScreenTimeDto } from './create-screen-time.dto.js';

export class UpdateScreenTimeDto extends PartialType(CreateScreenTimeDto) {}
