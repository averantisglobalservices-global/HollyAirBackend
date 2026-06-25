import {
Controller,
Get,
} from '@nestjs/common';
import { Param , Put} from '@nestjs/common';
import { Delete } from '@nestjs/common';
import { Patch } from '@nestjs/common';
import { UseGuards } from '@nestjs/common';
import { RolesService } from './roles.service';
import { Post, Body } from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionsDto } from './dto/assign-permission.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';




@UseGuards(JwtAuthGuard)

@Controller('admin/roles')
export class RolesController {
constructor(
private readonly rolesService: RolesService,
) {}

@Get()
findAll() {
return this.rolesService.findAll();
}
@Post()
create(
  @Body() dto: CreateRoleDto,
) {
  return this.rolesService.create(
    dto,
  );
}
@Get(':id')
findOne(
  @Param('id') id: string,
) {
  return this.rolesService.findOne(
    +id,
  );
}

@Put(':id')
update(
  @Param('id') id: string,
  @Body() dto: UpdateRoleDto,
) {
  return this.rolesService.update(
    +id,
    dto,
  );
}

@Delete(':id')
remove(
  @Param('id') id: string,
) {
  return this.rolesService.remove(
    +id,
  );
}


@Put(':id/permissions')
assignPermissions(
  @Param('id') id: string,
  @Body()
  dto: AssignPermissionsDto,
) {
  return this.rolesService.assignPermissions(
    +id,
    dto.permissionIds,
  );
}
}
