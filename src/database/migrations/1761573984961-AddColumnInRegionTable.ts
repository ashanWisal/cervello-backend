import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnInRegionTable1761573984961 implements MigrationInterface {
  private readonly tableName = 'regions';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns(this.tableName, [
      new TableColumn({
        name: 'currency_name',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'currency_code',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'country_code',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'dial_code',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'currency_symbol',
        type: 'varchar',
        isNullable: true,
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'currency_name');
    await queryRunner.dropColumn(this.tableName, 'currency_code');
    await queryRunner.dropColumn(this.tableName, 'country_code');
    await queryRunner.dropColumn(this.tableName, 'dial_code');
    await queryRunner.dropColumn(this.tableName, 'currency_symbol');
  }
}
