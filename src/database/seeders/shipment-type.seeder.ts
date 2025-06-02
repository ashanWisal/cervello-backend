// src/database/seeders/type.seeder.ts
import { ShipmentCategory } from '@app/modules/shipment/entities/shipment-category.entity';
import { ShipmentType } from '@app/modules/shipment/entities/shipment-type.entity';
import { ShipmentTypeEnum } from '@app/modules/shipment/enums/shipment-type.enum';
import { DataSource } from 'typeorm';

export async function seedShipmentTypes(dataSource: DataSource) {
  const shipmentCategoryRepository = dataSource.getRepository(ShipmentCategory);
  const shipmentTypeRepository = dataSource.getRepository(ShipmentType);

  let shipmentCategory = await shipmentCategoryRepository.findOne({
    where: { name: 'International' },
  });

  if (!shipmentCategory) {
    shipmentCategory = shipmentCategoryRepository.create({
      name: 'International',
    });
    await shipmentCategoryRepository.save(shipmentCategory);
    console.log(`Category "International" created`);
  }

  const types = Object.values(ShipmentTypeEnum);

  for (const typeName of types) {
    const exists = await shipmentTypeRepository.findOne({
      where: {
        name: typeName,
        shipment_category: { id: shipmentCategory.id },
      },
      relations: ['shipment_category'],
    });

    if (!exists) {
      const newType = shipmentTypeRepository.create({
        name: typeName,
        shipment_category: shipmentCategory,
      });
      await shipmentTypeRepository.save(newType);
      console.log(
        `Shipment type "${typeName}" created under category "International"`,
      );
    }
  }
}
