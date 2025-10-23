import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnsToUserTable1760971027926 implements MigrationInterface {
  private readonly tableName = 'users';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'citizenship_country',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'residence_country',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'citizenship_country');
    await queryRunner.dropColumn(this.tableName, 'residence_country');
  }
}
