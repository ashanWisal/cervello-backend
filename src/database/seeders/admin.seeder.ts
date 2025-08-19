import { Admin } from '@app/modules/admin/entities/admin.entity';
import { User } from '@app/modules/user/entities/user.entity';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

export async function seedAdmin(dataSource: DataSource) {
  const adminRepository = dataSource.getRepository(Admin);
  const userRepository = dataSource.getRepository(User);

  const adminData = {
    email: 'super.admin@gmail.com',
    password: '123456',
    role_id: 1,
    region_id: 1,
    full_name: 'Super Admin',
  };

  // Check if user already exists
  const existingUser = await userRepository.findOne({
    where: { email: adminData.email },
    relations: ['admin'],
  });

  if (existingUser) {
    if (existingUser.admin) {
      console.log(`Admin with email ${adminData.email} already exists.`);
      return existingUser.admin;
    } else {
      // User exists but no admin record, create admin record only
      const admin = adminRepository.create({
        user: existingUser,
        is_admin: true,
        added_by: existingUser.id,
        region_id: existingUser.region_id,
      });
      await adminRepository.save(admin);
      console.log(`Admin record created for existing user ${adminData.email}`);
      return admin;
    }
  }

  // Create new user only if it doesn't exist
  const hashedPassword = await bcrypt.hash(adminData.password, 10);

  const user = userRepository.create({
    email: adminData.email,
    password: hashedPassword,
    role_id: adminData.role_id,
    region_id: adminData.region_id,
    is_active: true,
    full_name: adminData.full_name,
    is_verified: true,
    phone: '+1234567890',
    security_level: 'admin',
    date_of_birth: '2001-04-07',
    gender: 'male',
    ssn: '123-45-6789',
    city: 'Colombo',
  });

  const savedUser = await userRepository.save(user);

  // Create admin record
  const admin = adminRepository.create({
    user: savedUser,
    is_admin: true,
    added_by: savedUser.id,
    region_id: savedUser.region_id,
  });

  await adminRepository.save(admin);
  console.log(`Super Admin created successfully for ${adminData.email}`);
  return admin;
}
