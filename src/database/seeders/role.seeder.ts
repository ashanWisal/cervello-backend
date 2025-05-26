// src/database/seeders/role.seeder.ts
import { Role } from '@app/modules/role/entities/role.entity';
import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { DataSource } from 'typeorm';

export const seedRoles = async (dataSource: DataSource) => {
  const roleRepository = dataSource.getRepository(Role);
  const roles = Object.values(UserRoleEnum);

  for (let i = 0; i < roles.length; i++) {
    const roleName = roles[i];
    const exists = await roleRepository.findOneBy({ name: roleName });

    if (!exists) {
      await roleRepository.save({ name: roleName });
      console.log(`Role "${roleName}" seeded`);
    } else {
      console.log(`Role "${roleName}" already exists`);
    }
  }
};
