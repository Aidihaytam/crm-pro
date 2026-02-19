import { IsOptional, IsIn, IsDateString } from 'class-validator';

export class UpdateContactStatusDto {
  @IsOptional()
  @IsIn(['to_contact', 'contacted', 'callback_scheduled', 'unreachable'])
  contactStatus?: string;

  @IsOptional()
  @IsDateString()
  nextContactDate?: string;
}