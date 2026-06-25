import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PermissionsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findAll() {
    const permissions =
      await this.prisma.permission.findMany({
        orderBy: {
          name: 'asc',
        },
      });

    return {
      success: true,
      message:
        'Permissions fetched successfully',
      data: permissions,
    };
  }
}