// src/database/seeders/role.seeder.ts
import { Role } from '@app/modules/role/entities/role.entity';
import { DataSource } from 'typeorm';

export const seedRoles = async (dataSource: DataSource) => {
  const roleRepository = dataSource.getRepository(Role);

  const roles = [
    'super admin',
    'admin',
    'customer',
    'driver',
    'dispatcher',
    'quote manager',
    'hr',
  ];

  for (const roleName of roles) {
    const exists = await roleRepository.findOneBy({ name: roleName });
    if (!exists) {
      await roleRepository.save({ name: roleName });
      console.log(`Role "${roleName}" seeded`);
    } else {
      console.log(`Role "${roleName}" already exists`);
    }
  }
};
