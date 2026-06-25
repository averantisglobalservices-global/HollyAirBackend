import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../../prisma/prisma.service';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';



@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findAll() {
    const users = await this.prisma.user.findMany({
      where: {
        deletedAt: null,
        role: {
          name: {
            not: 'CUSTOMER',
          },
        },
      },
      include: {
        role: true,
      },
      orderBy: {
        id: 'desc',
      },
    });

    return {
      success: true,
      message: 'Users fetched successfully',
      data: users,
    };
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        role: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      success: true,
      data: user,
    };
  }

  async create(dto: CreateUserDto) {
    const existingUser =
      await this.prisma.user.findUnique({
        where: {
          email: dto.email,
        },
      });

    if (existingUser) {
      throw new BadRequestException(
        'Email already exists',
      );
    }

    const password = await bcrypt.hash(
      dto.password,
      10,
    );

    const user =
      await this.prisma.user.create({
        data: {
          email: dto.email,
          password,
          roleId: dto.roleId,
          isActive: true,
          isVerified: true,
        },
        include: {
          role: true,
        },
      });

    return {
      success: true,
      message:
        'Admin user created successfully',
      data: user,
    };
  }

  async update(
    id: number,
    dto: UpdateUserDto,
  ) {
    const user =
      await this.prisma.user.findFirst({
        where: {
          id,
          deletedAt: null,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    if (
      dto.email &&
      dto.email !== user.email
    ) {
      const emailExists =
        await this.prisma.user.findUnique({
          where: {
            email: dto.email,
          },
        });

      if (emailExists) {
        throw new BadRequestException(
          'Email already exists',
        );
      }
    }

    const updated =
      await this.prisma.user.update({
        where: {
          id,
        },
        data: {
          email:
            dto.email ?? user.email,
          roleId:
            dto.roleId ?? user.roleId,
        },
        include: {
          role: true,
        },
      });

    return {
      success: true,
      message:
        'User updated successfully',
      data: updated,
    };
  }

  async updateStatus(
    id: number,
    isActive: boolean,
  ) {
    const user =
      await this.prisma.user.findFirst({
        where: {
          id,
          deletedAt: null,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    const updated =
      await this.prisma.user.update({
        where: {
          id,
        },
        data: {
          isActive,
        },
      });

    return {
      success: true,
      message:
        'User status updated successfully',
      data: updated,
    };
  }

  async remove(id: number) {
    const user =
      await this.prisma.user.findFirst({
        where: {
          id,
          deletedAt: null,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    await this.prisma.user.update({
      where: {
        id,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    return {
      success: true,
      message:
        'User deleted successfully',
    };
  }
}

