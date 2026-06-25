import {
Controller,
Get,
Post,
Put,
Delete,
Patch,
Param,
Body,
} from '@nestjs/common';

import { UsersService } from './users.service';

import { UseGuards } from '@nestjs/common';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';



@UseGuards(JwtAuthGuard)
@Controller('admin/users')
export class UsersController {
constructor(
private readonly usersService: UsersService,
) {}

@Get()
findAll() {
return this.usersService.findAll();
}

@Get(':id')
findOne(
@Param('id') id: string,
) {
return this.usersService.findOne(
+id,
);
}

@Post()
create(
@Body() dto: CreateUserDto,
) {
return this.usersService.create(
dto,
);
}

@Put(':id')
update(
@Param('id') id: string,
@Body() dto: UpdateUserDto,
) {
return this.usersService.update(
+id,
dto,
);
}

@Patch(':id/status')
updateStatus(
@Param('id') id: string,
@Body()
dto: UpdateUserStatusDto,
) {
return this.usersService.updateStatus(
+id,
dto.isActive,
);
}

@Delete(':id')
remove(
@Param('id') id: string,
) {
return this.usersService.remove(
+id,
);
}
}
