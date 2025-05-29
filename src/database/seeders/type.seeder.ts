// src/database/seeders/type.seeder.ts
import { DataSource } from 'typeorm';
import { Type } from '@app/modules/shipment/type/entities/type.entity';
import { Category } from '@app/modules/shipment/category/entities/category.entity';

export async function seedTypes(dataSource: DataSource) {
  const categoryRepository = dataSource.getRepository(Category);
  const typeRepository = dataSource.getRepository(Type);

  let category = await categoryRepository.findOne({
    where: { name: 'International' },
  });

  if (!category) {
    category = categoryRepository.create({ name: 'International' });
    await categoryRepository.save(category);
    console.log(`Category "International" created`);
  }

  const types = ['Port to Door', 'Door to Door', 'Door to Port'];

  for (const name of types) {
    const exists = await typeRepository.findOne({
      where: { name, category: { id: category.id } },
      relations: ['category'],
    });

    if (!exists) {
      const newType = typeRepository.create({
        name,
        category,
      });
      await typeRepository.save(newType);
      console.log(`Type "${name}" seeded under "International"`);
    } else {
      console.log(`Type "${name}" already exists under "International"`);
    }
  }
}
