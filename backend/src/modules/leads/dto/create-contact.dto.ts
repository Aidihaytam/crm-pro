import { IsString, IsOptional, IsIn, IsBoolean, IsDateString, IsInt } from 'class-validator';

export class CreateContactDto {
  @IsInt()
  leadId: number;

  @IsString()
  @IsIn(['phone', 'email', 'sms', 'meeting', 'other'])
  contactType: string;

  @IsString()
  @IsIn(['no_answer', 'busy', 'callback_requested', 'not_interested', 'interested', 'converted', 'wrong_number'])
  result: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsDateString()
  callbackDate?: string;

  @IsBoolean()
  isSuccessful: boolean;
}