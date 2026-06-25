import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';
import { Get } from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';

@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
  ) {}

  @Post('create-admin')
  createAdmin(
    @Body() body: CreateAdminDto,
  ) {
    return this.adminService.createAdmin(body);
  }
  @Get('list')
getAllAdmins() {
  return this.adminService.getAllAdmins();
}
}