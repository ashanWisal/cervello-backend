import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnsToDriverTable1760972478226
  implements MigrationInterface
{
  private readonly tableName = 'drivers';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'emergency_contact_name',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'emergency_contact_name');
  }
}
