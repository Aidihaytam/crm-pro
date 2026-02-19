import { IsString, IsOptional, IsEmail, IsIn, MaxLength } from 'class-validator';

export class CreateLeadDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  fullName?: string; // Un seul champ pour le nom complet

  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  company?: string;

  @IsOptional()
  @IsString()
  @IsIn(['web', 'phone', 'email', 'referral', 'social', 'import', 'other'])
  source?: string;

  @IsOptional()
  @IsString()
  @IsIn(['Orange', 'Maroc Telecom'])
  productName?: string;
}