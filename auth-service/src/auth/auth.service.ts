import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service';

import {

  BadRequestException,
} from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) { }

  async register(body: any) {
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

    const customerRole =
      await this.prisma.role.findUnique({
        where: {
          name: 'CUSTOMER',
        },
      });

    if (!customerRole) {
      throw new ConflictException(
        'Customer role not found',
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        body.password,
        10,
      );

    const user =
      await this.prisma.user.create({
        data: {
          email: body.email,
          password: hashedPassword,
          roleId: customerRole.id,
        },
        include: {
          role: true,
        },
      });

    return {
      success: true,
      message:
        'User registered successfully',
      data: {
        id: user.id,
        email: user.email,
        role: user.role.name,
      },
    };
  }

  async login(body: any) {
    const user =
      await this.prisma.user.findUnique({
        where: {
          email: body.email,
        },
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      });

    if (!user) {
      throw new UnauthorizedException(
        'Invalid credentials',
      );
    }

    if (user.deletedAt) {
      throw new UnauthorizedException(
        'Account not found',
      );
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        'Account is inactive',
      );
    }

    const isPasswordMatch =
      await bcrypt.compare(
        body.password,
        user.password,
      );

    if (!isPasswordMatch) {
      throw new UnauthorizedException(
        'Invalid credentials',
      );
    }

    const adminRoles = [
      'SUPER_ADMIN',
      'ADMIN',
      'SUPPORT_ADMIN',
    ];

    if (
      adminRoles.includes(
        user.role?.name || '',
      ) &&
      !user.isVerified
    ) {
      throw new UnauthorizedException(
        'Account is not verified',
      );
    }

    const permissionNames =
      user.role?.permissions.map(
        (rp) => rp.permission.name,
      ) || [];

    // Default permission structure
    const permissions = {
      dashboard: {
        view: false,
        edit: false,
      },

      admin_user: {
        view: false,
        create: false,
        update: false,
        delete: false,
        status: false,
      },

      role: {
        view: false,
        create: false,
        update: false,
        delete: false,
      },

      permission: {
        view: false,
        assign: false,
      },

      airline_partner: {
        view: false,
        create: false,
        update: false,
        delete: false,
        status: false,
      },

      customer: {
        view: false,
        create: false,
        update: false,
        delete: false,
        status: false,
      },
    };

    // Set granted permissions to true
    permissionNames.forEach(
      (permissionName) => {
        const [module, action] =
          permissionName.split('.');

        if (
          permissions[module] &&
          action in permissions[module]
        ) {
          permissions[module][action] =
            true;
        }
      },
    );

    const token =
      this.jwtService.sign({
        sub: user.id,
        email: user.email,
        role: user.role?.name,
        permissions: permissionNames,
      });

    const appUrl =
      process.env.APP_URL;

    return {
      success: true,
      message: 'Login successful',

      data: {
        accessToken: token,

        user: {
          id: user.id,

          firstName:
            user.firstName,

          lastName:
            user.lastName,

          email:
            user.email,

          phoneNumber:
            user.phoneNumber,

          role:
            user.role?.name,

          isVerified:
            user.isVerified,

          isActive:
            user.isActive,

          profileImage:
            user.profileImage,

          profileImageUrl:
            user.profileImage
              ? `${appUrl}/uploads/profiles/${user.profileImage}`
              : null,
        },

        permissions,
      },
    };
  }

  private buildPermissions(
    permissions: string[],
  ) {
    const result: any = {};

    permissions.forEach((permission) => {
      const [module, action] =
        permission.split('.');

      if (!result[module]) {
        result[module] = {};
      }

      result[module][action] = true;
    });

    return result;
  }

  async getProfile(userId: number) {
    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      });

    if (
      !user ||
      user.deletedAt
    ) {
      throw new UnauthorizedException(
        'User not found',
      );
    }

    const permissionNames =
      user.role?.permissions.map(
        (rp) => rp.permission.name,
      ) || [];

    const permissions: any = {};

    permissionNames.forEach(
      (permission) => {
        const [
          module,
          action,
        ] = permission.split('.');

        if (!permissions[module]) {
          permissions[module] = {};
        }

        permissions[module][action] =
          true;
      },
    );

    const appUrl =
      process.env.APP_URL;

    return {
      success: true,
      data: {
        id: user.id,

        firstName:
          user.firstName,

        lastName:
          user.lastName,

        email:
          user.email,

        phoneNumber:
          user.phoneNumber,

        role:
          user.role?.name,

        isVerified:
          user.isVerified,

        isActive:
          user.isActive,

        profileImage:
          user.profileImage,

        profileImageUrl:
          user.profileImage
            ? `${appUrl}/uploads/profiles/${user.profileImage}`
            : null,

        permissions,
      },
    };
  }
  async updateProfile(
    userId: number,
    body: any,
    file?: Express.Multer.File,
  ) {
    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

    if (
      !user ||
      user.deletedAt
    ) {
      throw new UnauthorizedException(
        'User not found',
      );
    }

    const updated =
      await this.prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          firstName:
            body.firstName ??
            user.firstName,

          lastName:
            body.lastName ??
            user.lastName,

          email:
            body.email ??
            user.email,

          phoneNumber:
            body.phoneNumber ??
            user.phoneNumber,

          ...(file && {
            profileImage:
              file.filename,
          }),
        },
      });

    const appUrl =
      process.env.APP_URL;

    return {
      success: true,
      message:
        'Profile updated successfully',
      data: {
        id: updated.id,

        firstName:
          updated.firstName,

        lastName:
          updated.lastName,

        email:
          updated.email,

        phoneNumber:
          updated.phoneNumber,

        profileImage:
          updated.profileImage,

        profileImageUrl:
          updated.profileImage
            ? `${appUrl}/uploads/profiles/${updated.profileImage}`
            : null,
      },
    };
  }
  async changePassword(
    userId: number,
    body: any,
  ) {
    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

    if (
      !user ||
      user.deletedAt
    ) {
      throw new UnauthorizedException(
        'User not found',
      );
    }

    const isPasswordValid =
      await bcrypt.compare(
        body.currentPassword,
        user.password,
      );

    if (!isPasswordValid) {
      throw new BadRequestException(
        'Current password is incorrect',
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        body.newPassword,
        10,
      );

    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        password:
          hashedPassword,
      },
    });

    return {
      success: true,
      message:
        'Password updated successfully !!',
    };
  }
}