import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  MinLength,
} from 'class-validator';

export class CreateAdminDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @IsNumber()
  roleId: number;
}