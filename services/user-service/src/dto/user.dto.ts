import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { CreateUserDto, LoginDto, UpdateUserDto } from '@imagine-creator/shared';

export class CreateUserDtoValidation implements CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  @MinLength(1)
  firstName!: string;

  @IsString()
  @MinLength(1)
  lastName!: string;
}

export class LoginDtoValidation implements LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}

export class UpdateUserDtoValidation implements UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  lastName?: string;

  @IsOptional()
  @IsString()
  avatar?: string;
}
