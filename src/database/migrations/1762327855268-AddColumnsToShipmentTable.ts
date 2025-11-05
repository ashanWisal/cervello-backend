import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnsToShipmentTable1762327855268
  implements MigrationInterface
{
  private readonly tableName = 'shipments';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'total_estimated_price',
        type: 'decimal',
        precision: 10,
        scale: 2,
        isNullable: true,
        default: 0,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'total_estimated_price');
  }
}
