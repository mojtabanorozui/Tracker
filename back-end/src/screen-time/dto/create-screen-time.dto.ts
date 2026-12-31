import {
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateScreenTimeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  app_name: string;

  @IsInt()
  @IsPositive()
  duration: number;
}
