import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnsToLicensesTable1760985930779
  implements MigrationInterface
{
  private readonly tableName = 'licenses';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'endorsements',
        type: 'text',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'cdl_front_image',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'cdl_back_image',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'endorsements');
    await queryRunner.dropColumn(this.tableName, 'cdl_front_image');
    await queryRunner.dropColumn(this.tableName, 'cdl_back_image');
  }
}
