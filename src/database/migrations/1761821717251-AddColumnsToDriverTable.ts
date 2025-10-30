import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnsToDriverTable1761821717251
  implements MigrationInterface
{
  private readonly tableName = 'drivers';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'language_proficiency',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'language_proficiency');
  }
}
