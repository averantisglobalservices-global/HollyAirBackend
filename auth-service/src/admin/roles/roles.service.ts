import { Injectable,NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  BadRequestException,
} from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findAll() {
    const roles =
      await this.prisma.role.findMany({
        include: {
          users: true,
          permissions: true,
        },
        orderBy: {
          id: 'asc',
        },
      });

    return {
      success: true,
      message: 'Roles fetched successfully',
      data: roles.map((role) => ({
        id: role.id,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,

        userCount:
          role.users.length,

        permissionCount:
          role.permissions.length,

        createdAt:
          role.createdAt,
      })),
    };
  }

  async create(dto: CreateRoleDto) {
  const existingRole =
    await this.prisma.role.findUnique({
      where: {
        name: dto.name,
      },
    });

  if (existingRole) {
    throw new BadRequestException(
      'Role already exists',
    );
  }

  const role =
    await this.prisma.role.create({
      data: {
        name: dto.name,
        description:
          dto.description,
      },
    });

  return {
    success: true,
    message:
      'Role created successfully',
    data: role,
  };
}

async findOne(id: number) {
  const role =
    await this.prisma.role.findUnique({
      where: {
        id,
      },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    });

  if (!role) {
    throw new NotFoundException(
      'Role not found',
    );
  }

  return {
    success: true,
    data: {
      id: role.id,
      name: role.name,
      description:
        role.description,
      isSystem:
        role.isSystem,

      permissions:
        role.permissions.map(
          (item) => ({
            id: item.permission.id,
            name:
              item.permission.name,
          }),
        ),
    },
  };
}

async update(
  id: number,
  dto: UpdateRoleDto,
) {
  const role =
    await this.prisma.role.findUnique({
      where: {
        id,
      },
    });

  if (!role) {
    throw new NotFoundException(
      'Role not found',
    );
  }

  if (role.isSystem) {
    throw new BadRequestException(
      'System role cannot be modified',
    );
  }

  const updated =
    await this.prisma.role.update({
      where: {
        id,
      },
      data: {
        name:
          dto.name ??
          role.name,

        description:
          dto.description ??
          role.description,
      },
    });

  return {
    success: true,
    message:
      'Role updated successfully',
    data: updated,
  };
}

async remove(id: number) {
  const role =
    await this.prisma.role.findUnique({
      where: {
        id,
      },
    });

  if (!role) {
    throw new NotFoundException(
      'Role not found',
    );
  }

  if (role.isSystem) {
    throw new BadRequestException(
      'System role cannot be deleted',
    );
  }

  const users =
    await this.prisma.user.count({
      where: {
        roleId: id,
      },
    });

  if (users > 0) {
    throw new BadRequestException(
      'Role is assigned to users',
    );
  }

  await this.prisma.role.delete({
    where: {
      id,
    },
  });

  return {
    success: true,
    message:
      'Role deleted successfully',
  };
}

async assignPermissions(
  roleId: number,
  permissionIds: number[],
) {
  const role =
    await this.prisma.role.findUnique({
      where: {
        id: roleId,
      },
    });

  if (!role) {
    throw new NotFoundException(
      'Role not found',
    );
  }

  await this.prisma.rolePermission.deleteMany({
    where: {
      roleId,
    },
  });

  for (const permissionId of permissionIds) {
    await this.prisma.rolePermission.create({
      data: {
        roleId,
        permissionId,
      },
    });
  }

  return {
    success: true,
    message:
      'Permissions assigned successfully',
  };
}

}