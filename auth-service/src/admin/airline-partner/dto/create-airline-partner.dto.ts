import { IsString, IsOptional, IsInt } from 'class-validator';

export class CreateAirlinePartnerDto {
  @IsString()
  image: string;

  @IsOptional()
  @IsInt()
  displayOrder?: number;
}