import {
  IsOptional,
  IsInt,
} from 'class-validator';

export class UpdateAirlinePartnerDto {
  @IsOptional()
  @IsInt()
  displayOrder?: number;

  @IsOptional()
  isActive?: boolean;
}