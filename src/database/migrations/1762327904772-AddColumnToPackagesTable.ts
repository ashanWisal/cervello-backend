import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnToPackagesTable1762327904772
  implements MigrationInterface
{
  private readonly tableName = 'packages';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'estimated_price',
        type: 'decimal',
        precision: 10,
        scale: 2,
        isNullable: true,
        default: 0,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'estimated_price');
  }
}
