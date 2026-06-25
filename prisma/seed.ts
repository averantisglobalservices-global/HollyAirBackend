import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting RBAC seed...');

  // =========================
  // ROLES
  // =========================
  await prisma.role.createMany({
    data: [
      {
        name: 'SUPER_ADMIN',
        description: 'Full system access',
        isSystem: true,
      },
      {
        name: 'ADMIN',
        description: 'Administrative access',
        isSystem: true,
      },
      {
        name: 'SUPPORT_ADMIN',
        description: 'Support team access',
        isSystem: true,
      },
      {
        name: 'CUSTOMER',
        description: 'Website customer',
        isSystem: true,
      },
    ],
    skipDuplicates: true,
  });

  // =========================
  // PERMISSIONS
  // =========================
  await prisma.permission.createMany({
    data: [
      // Dashboard
      { name: 'dashboard.view' },
      { name: 'dashboard.edit' },

      // Admin Users
      { name: 'admin_user.view' },
      { name: 'admin_user.create' },
      { name: 'admin_user.update' },
      { name: 'admin_user.delete' },
      { name: 'admin_user.status' },

      // Roles
      { name: 'role.view' },
      { name: 'role.create' },
      { name: 'role.update' },
      { name: 'role.delete' },

      // Permissions
      { name: 'permission.view' },
      { name: 'permission.assign' },

      // Airline Partners
      { name: 'airline_partner.view' },
      { name: 'airline_partner.create' },
      { name: 'airline_partner.update' },
      { name: 'airline_partner.delete' },
      { name: 'airline_partner.status' },

      // Customers
      { name: 'customer.view' },
      { name: 'customer.create' },
      { name: 'customer.update' },
      { name: 'customer.delete' },
      { name: 'customer.status' },
    ],
    skipDuplicates: true,
  });

  // =========================
  // GET ROLES
  // =========================
  const superAdminRole = await prisma.role.findUnique({
    where: {
      name: 'SUPER_ADMIN',
    },
  });

  const adminRole = await prisma.role.findUnique({
    where: {
      name: 'ADMIN',
    },
  });

  const supportAdminRole = await prisma.role.findUnique({
    where: {
      name: 'SUPPORT_ADMIN',
    },
  });

  const customerRole = await prisma.role.findUnique({
    where: {
      name: 'CUSTOMER',
    },
  });

  if (
    !superAdminRole ||
    !adminRole ||
    !supportAdminRole ||
    !customerRole
  ) {
    throw new Error('Required roles not found');
  }

  // =========================
  // SUPER ADMIN -> ALL PERMISSIONS
  // =========================
  const permissions =
    await prisma.permission.findMany();

  for (const permission of permissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: superAdminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: superAdminRole.id,
        permissionId: permission.id,
      },
    });
  }

  // =========================
  // ADMIN PERMISSIONS
  // =========================
  const adminPermissions = [
    'dashboard.view',
    'dashboard.edit',

    'admin_user.view',
    'admin_user.create',
    'admin_user.update',
    'admin_user.status',

    'role.view',

    'airline_partner.view',
    'airline_partner.create',
    'airline_partner.update',
    'airline_partner.status',

    'customer.view',
    'customer.update',
    'customer.status',
  ];

  for (const permissionName of adminPermissions) {
    const permission =
      await prisma.permission.findUnique({
        where: {
          name: permissionName,
        },
      });

    if (!permission) continue;

    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id,
      },
    });
  }

  // =========================
  // SUPPORT ADMIN PERMISSIONS
  // =========================
  const supportPermissions = [
    'dashboard.view',

    'customer.view',
    'customer.update',

    'airline_partner.view',

    'admin_user.view',
  ];

  for (const permissionName of supportPermissions) {
    const permission =
      await prisma.permission.findUnique({
        where: {
          name: permissionName,
        },
      });

    if (!permission) continue;

    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: supportAdminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: supportAdminRole.id,
        permissionId: permission.id,
      },
    });
  }

  // =========================
  // SUPER ADMIN USER
  // =========================
  const existingSuperAdmin =
    await prisma.user.findUnique({
      where: {
        email: 'superadmin@hollyair.com',
      },
    });

  if (!existingSuperAdmin) {
    const hashedPassword =
      await bcrypt.hash(
        'Admin@123',
        10,
      );

    await prisma.user.create({
      data: {
        email: 'superadmin@hollyair.com',
        password: hashedPassword,
        isVerified: true,
        isActive: true,
        roleId: superAdminRole.id,
      },
    });

    console.log(
      '✅ SUPER_ADMIN user created',
    );
  }

  console.log(
    '✅ RBAC seed completed successfully',
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });