import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from '../auth/auth.module';
import { AdminModule } from '../admin/admin.module';
import { AirlinePartnerModule } from '../admin/airline-partner/airline-partner.module';
import { RolesModule } from '../admin/roles/roles.module';
import { PermissionsModule } from '../admin/permissions/permissions.module';
import { UsersModule } from '../admin/users/users.module';


// import { AdminModule } from '..//admin/admin.module';
@Module({
 imports: [
  AuthModule,
  AdminModule,
  AirlinePartnerModule,
  RolesModule,
  PermissionsModule,
  UsersModule
],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}