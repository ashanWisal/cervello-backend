// src/database/seed.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { seedRoles } from './seeders/role.seeder';
import { seedPermissions } from './seeders/permission.seeder';
import { seedRegions } from './seeders/region.seeder';
import { seedShipmentTypes } from './seeders/shipment-type.seeder';
import { seedShipmentCategories } from './seeders/shipment-category.seeder';
import { seedAdmin } from './seeders/admin.seeder';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  await seedRoles(dataSource);
  await seedPermissions(dataSource);
  await seedRegions(dataSource);
  await seedShipmentCategories(dataSource);
  await seedShipmentTypes(dataSource);
  await seedAdmin(dataSource);

  await app.close();
}
bootstrap();
