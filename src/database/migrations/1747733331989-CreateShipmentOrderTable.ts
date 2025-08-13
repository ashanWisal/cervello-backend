import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';
import { AssigneeStatusEnum } from '@app/modules/shipment/enums/assginee-status.enum';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateShipmentOrderTable1747733331989
  implements MigrationInterface
{
  private readonly tableName = 'shipment_orders';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: this.tableName,
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          { name: 'shipment_id', type: 'int', isNullable: false },
          { name: 'dispatcher_id', type: 'int', isNullable: true },
          { name: 'driver_id', type: 'int', isNullable: true },
          { name: 'assignee_id', type: 'int', isNullable: true },
          {
            name: 'assignee_status',
            type: 'enum',
            enum: Object.values(AssigneeStatusEnum),
            isNullable: true,
          },
          {
            name: 'assigned_driver_type',
            type: 'enum',
            enum: Object.values(DriverTypeEnum),
            isNullable: true,
          },
          {
            name: 'delivery_status',
            type: 'enum',
            enum: Object.values(DeliveryStatusEnum),
            default: `'${DeliveryStatusEnum.PENDING}'`,
            isNullable: false,
          },
          {
            name: 'order_status',
            type: 'enum',
            enum: Object.values(DeliveryStatusEnum),
            default: `'${DeliveryStatusEnum.PENDING}'`,
            isNullable: false,
          },
          { name: 'dispatched_date', type: 'timestamp', isNullable: true },
          {
            name: 'estimated_delivery_date',
            type: 'timestamp',
            isNullable: true,
          },
          { name: 'mode_of_transport', type: 'varchar', isNullable: true },
          { name: 'notes', type: 'text', isNullable: true },
          { name: 'issues', type: 'text', isNullable: true },
          { name: 'receipt', type: 'text', isNullable: true },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'deleted_at',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
    );

    await queryRunner.createForeignKeys(this.tableName, [
      new TableForeignKey({
        columnNames: ['shipment_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'shipments',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['dispatcher_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'dispatchers',
        onDelete: 'SET NULL',
      }),
      new TableForeignKey({
        columnNames: ['driver_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'drivers',
        onDelete: 'SET NULL',
      }),
      new TableForeignKey({
        columnNames: ['assignee_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'drivers',
        onDelete: 'SET NULL',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const foreignKey of table.foreignKeys?.filter((fk) =>
        ['shipment_id', 'dispatcher_id', 'driver_id', 'assignee_id'].includes(
          fk.name,
        ),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
