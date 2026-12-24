import { IsEmail, IsString, MinLength } from 'class-validator';

export class LogInDto {
  @IsString()
  @MinLength(8)
  password: string;
  @IsEmail()
  email: string;
}
