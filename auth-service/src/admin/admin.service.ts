import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
  ) {}

  async createAdmin(body: any) {
    /**
     * Rule:
     * SUPER_ADMIN cannot be created manually
     */
    if (body.roleId === 1) {
      throw new BadRequestException(
        'SUPER_ADMIN cannot be created manually',
      );
    }

    /**
     * Check email already exists
     */
    const existingUser =
      await this.prisma.user.findUnique({
        where: {
          email: body.email,
        },
      });

    if (existingUser) {
      throw new ConflictException(
        'Email already exists',
      );
    }

    /**
     * Validate role exists
     */
    const role =
      await this.prisma.role.findUnique({
        where: {
          id: body.roleId,
        },
      });

    if (!role) {
      throw new NotFoundException(
        'Role not found',
      );
    }

    /**
     * Hash password
     */
    const hashedPassword =
      await bcrypt.hash(body.password, 10);

    /**
     * Create admin
     */
    const user =
      await this.prisma.user.create({
        data: {
          email: body.email,
          password: hashedPassword,
          roleId: body.roleId,
          isVerified: true,
        },
      });

    return {
      message: 'Admin created successfully',
      user,
    };
  }

  async getAllAdmins() {
  const admins = await this.prisma.user.findMany({
    where: {
      deletedAt: null,
    },
    include: {
      role: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return {
    message: 'Admin list fetched successfully',
    data: admins.map((admin) => ({
      id: admin.id,
      email: admin.email,
      role: admin.role?.name || null,
      isActive: admin.isActive,
      isVerified: admin.isVerified,
      createdAt: admin.createdAt,
    })),
  };
}
}