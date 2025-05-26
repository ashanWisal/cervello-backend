// src/database/seeders/permission.seeder.ts
import { Permission } from '@app/modules/role/entities/permission.entity';
import { DataSource } from 'typeorm';

export async function seedPermissions(dataSource: DataSource) {
  const permissionRepository = dataSource.getRepository(Permission);

  const permissions = [
    { name: 'user:create', description: 'Create users' },
    { name: 'user:view', description: 'View users' },
    { name: 'user:update', description: 'Update users' },
    { name: 'user:delete', description: 'Delete users' },

    { name: 'quote:create', description: 'Create quotes' },
    { name: 'quote:view', description: 'View quotes' },
    { name: 'quote:update', description: 'Update quotes' },
    { name: 'quote:delete', description: 'Delete quotes' },

    { name: 'vehicle:create', description: 'Create vehicles' },
    { name: 'vehicle:view', description: 'View vehicles' },
    { name: 'vehicle:update', description: 'Update vehicles' },
    { name: 'vehicle:delete', description: 'Delete vehicles' },

    { name: 'role:create', description: 'Create roles' },
    { name: 'role:view', description: 'View roles' },
    { name: 'role:update', description: 'Update roles' },
    { name: 'role:delete', description: 'Delete roles' },

    { name: 'permission:view', description: 'View permissions' },
    { name: 'permission:assign', description: 'Assign permissions to roles' },

    { name: 'dispatcher:create', description: 'Create dispatchers' },
    { name: 'dispatcher:view', description: 'View dispatchers' },
    { name: 'dispatcher:update', description: 'Update dispatchers' },
    { name: 'dispatcher:delete', description: 'Delete dispatchers' },

    { name: 'profile:view', description: 'View profile' },
    { name: 'profile:update', description: 'Update profile' },

    { name: 'document:upload', description: 'Upload documents' },
    { name: 'document:view', description: 'View documents' },
    { name: 'document:delete', description: 'Delete documents' },

    { name: 'driver:create', description: 'Create drivers' },
    { name: 'driver:view', description: 'View drivers' },
    { name: 'driver:update', description: 'Update drivers' },
    { name: 'driver:delete', description: 'Delete drivers' },

    { name: 'employee:create', description: 'Create employees' },
    { name: 'employee:view', description: 'View employees' },
    { name: 'employee:update', description: 'Update employees' },
    { name: 'employee:delete', description: 'Delete employees' },

    { name: 'hr:create', description: 'Create HR' },
    { name: 'hr:view', description: 'View HR' },
    { name: 'hr:update', description: 'Update HR' },
    { name: 'hr:delete', description: 'Delete HR' },
  ];

  for (const permission of permissions) {
    const exists = await permissionRepository.findOne({
      where: { name: permission.name },
    });
    if (!exists) {
      await permissionRepository.save(permission);
      console.log(`Permission "${permission.name}" seeded`);
    } else {
      console.log(`Permission "${permission.name}" already exists`);
    }
  }
}
