// src/database/seeders/permission.seeder.ts
import { RegionEntity } from '@modules/user/entities/region.entity';
import { DataSource } from 'typeorm';

export async function seedRegions(dataSource: DataSource) {
  const regionRepository = dataSource.getRepository(RegionEntity);

  const regions = [
    { name: 'United States' },
    { name: 'Australia' },
    { name: 'Belgium' },
    { name: 'Germany' },
    { name: 'Italy' },
    { name: 'Japan' },
    { name: 'Netherlands' },
    { name: 'South Korea' },
    { name: 'United Kingdom' },
  ];

  for (const region of regions) {
    const exists = await regionRepository.findOne({
      where: { name: region.name },
    });
    if (!exists) {
      await regionRepository.save(region);
    }
  }
}
