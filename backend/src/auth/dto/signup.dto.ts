
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
  IsOptional,
  IsInt,
  Min,
  Max,
} from 'class-validator';

import { Type } from 'class-transformer';

enum SignupRole {
  STUDENT = 'STUDENT',
  MENTOR = 'MENTOR',
  INDUSTRY = 'INDUSTRY',
}

export class SignupDto {
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsEnum(SignupRole)
  role: SignupRole;

  // Student information
  @IsOptional()
  @IsString()
  university?: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(8)
  semester?: number;

  // Mentor information
  @IsOptional()
  @IsString()
  designation?: string;

  // Industry information
  @IsOptional()
  @IsString()
  companyName?: string;

  @IsOptional()
  @IsString()
  industryType?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
