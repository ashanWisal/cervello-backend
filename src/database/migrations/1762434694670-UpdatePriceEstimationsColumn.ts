import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class UpdatePriceEstimationsColumn1762434694670
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Change estimated_price column in packages table from decimal to varchar
    await queryRunner.changeColumn(
      'packages',
      'estimated_price',
      new TableColumn({
        name: 'estimated_price',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    // Change total_estimated_price column in shipments table from decimal to varchar
    await queryRunner.changeColumn(
      'shipments',
      'total_estimated_price',
      new TableColumn({
        name: 'total_estimated_price',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert estimated_price column in packages table back to decimal
    await queryRunner.changeColumn(
      'packages',
      'estimated_price',
      new TableColumn({
        name: 'estimated_price',
        type: 'decimal',
        precision: 10,
        scale: 2,
        isNullable: true,
        default: 0,
      }),
    );

    // Revert total_estimated_price column in shipments table back to decimal
    await queryRunner.changeColumn(
      'shipments',
      'total_estimated_price',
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
}
