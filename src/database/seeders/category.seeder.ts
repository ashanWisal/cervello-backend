// src/database/seeders/category.seeder.ts
import { Category } from '@app/modules/shipment/category/entities/category.entity';
import { DataSource } from 'typeorm';

export async function seedCategories(dataSource: DataSource) {
  const categoryRepository = dataSource.getRepository(Category);

  const categories = [{ name: 'International' }];

  for (const category of categories) {
    const exists = await categoryRepository.findOne({
      where: { name: category.name },
    });
    if (!exists) {
      await categoryRepository.save(category);
      console.log(`Category "${category.name}" seeded`);
    } else {
      console.log(`Category "${category.name}" already exists`);
    }
  }
}
