// src/database/seed.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { seedRoles } from './seeders/role.seeder';
import { seedPermissions } from './seeders/permission.seeder';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  await seedRoles(dataSource);
  await seedPermissions(dataSource);

  await app.close();
}
bootstrap();
