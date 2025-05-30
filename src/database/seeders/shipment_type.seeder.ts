// src/database/seeders/type.seeder.ts
import { ShipmentCategory } from '@app/modules/shipment_category/entities/shipment_category.entity';
import { ShipmentType } from '@app/modules/shipment_type/entities/shipment_type.entity';
import { DataSource } from 'typeorm';

export async function seedShipmentTypes(dataSource: DataSource) {
  const shipmentCategoryRepository = dataSource.getRepository(ShipmentCategory);
  const shipmentTypeRepository = dataSource.getRepository(ShipmentType);

  let shipment_category = await shipmentCategoryRepository.findOne({
    where: { name: 'International' },
  });

  if (!shipment_category) {
    shipment_category = shipmentCategoryRepository.create({
      name: 'International',
    });
    await shipmentCategoryRepository.save(shipment_category);
    console.log(`Category "International" created`);
  }

  const types = ['Port to Door', 'Door to Door', 'Door to Port'];

  for (const name of types) {
    const exists = await shipmentTypeRepository.findOne({
      where: { name, shipment_category: { id: shipment_category.id } },
      relations: ['shipment_category'],
    });

    if (!exists) {
      const newType = shipmentTypeRepository.create({
        name,
        shipment_category,
      });
      await shipmentTypeRepository.save(newType);
      console.log(`Shipment Type "${name}" seeded under "International"`);
    } else {
      console.log(
        `Shipment Type "${name}" already exists under "International"`,
      );
    }
  }
}
