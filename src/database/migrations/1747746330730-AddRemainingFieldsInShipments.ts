import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddRemainingFieldsInShipments1747746330730
  implements MigrationInterface
{
  private readonly tableName = 'shipments';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns(this.tableName, [
      new TableColumn({
        name: 'customer_id',
        type: 'int',
        isNullable: false,
      }),
      new TableColumn({
        name: 'shipment_type_id',
        type: 'int',
        isNullable: false,
      }),
      new TableColumn({
        name: 'shipment_order_id',
        type: 'int',
        isNullable: true,
      }),
      new TableColumn({
        name: 'shipment_category_id',
        type: 'int',
        isNullable: true,
      }),
    ]);

    await queryRunner.createForeignKeys(this.tableName, [
      new TableForeignKey({
        columnNames: ['customer_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'customers',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['shipment_type_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'shipment_types',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['shipment_order_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'shipment_orders',
        onDelete: 'SET NULL',
      }),
      new TableForeignKey({
        columnNames: ['shipment_category_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'shipment_categories',
        onDelete: 'SET NULL',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const foreignKey of table.foreignKeys?.filter((fk) =>
        ['customer_id', 'shipment_type_id', 'shipment_order_id'].includes(
          fk.name,
        ),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
