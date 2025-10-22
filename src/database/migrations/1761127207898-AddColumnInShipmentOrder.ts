import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnInShipmentOrder1761127207898
  implements MigrationInterface
{
  private readonly tableName = 'shipment_orders';
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'tracking_id',
        type: 'varchar',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'tracking_id');
  }
}
