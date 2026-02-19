import { IsString, IsOptional, IsInt } from 'class-validator';

export class ConvertToProspectDto {
    @IsOptional()
    @IsString()
    notes?: string; // Notes sur la conversion

    @IsOptional()
    @IsInt()
    assignedManagerId?: number; // Manager assigné pour la suite
}