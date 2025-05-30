// src/database/seeders/category.seeder.ts
import { ShipmentCategory } from '@app/modules/shipment_category/entities/shipment_category.entity';
import { DataSource } from 'typeorm';

export async function seedShipmentCategories(dataSource: DataSource) {
  const shipmentCategoryRepository = dataSource.getRepository(ShipmentCategory);

  const shipment_categories = [{ name: 'International' }];

  for (const shipment_category of shipment_categories) {
    const exists = await shipmentCategoryRepository.findOne({
      where: { name: shipment_category.name },
    });
    if (!exists) {
      await shipmentCategoryRepository.save(shipment_category);
      console.log(`Shipment Category "${shipment_category.name}" seeded`);
    } else {
      console.log(
        `Shipment Category "${shipment_category.name}" already exists`,
      );
    }
  }
}
