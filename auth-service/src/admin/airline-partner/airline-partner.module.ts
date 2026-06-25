import { Module } from '@nestjs/common';
import { AirlinePartnerController } from './airline-partner.controller';
import { AirlinePartnerService } from './airline-partner.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AirlinePartnerController],
  providers: [AirlinePartnerService],
})
export class AirlinePartnerModule {}