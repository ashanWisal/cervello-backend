import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnsInUser1759325048124 implements MigrationInterface {
  private readonly tableName = 'users';
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'terminate_reason',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'zip_code',
        type: 'varchar',
        length: '20',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'street_address',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'state',
        type: 'varchar',
        length: '100',
        isNullable: true,
      }),
    );

    await queryRunner.changeColumn(
      this.tableName,
      'date_of_birth',
      new TableColumn({
        name: 'date_of_birth',
        type: 'date',
        isNullable: true,
      }),
    );
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'terminated_at',
        type: 'date',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'terminate_reason');
    await queryRunner.dropColumn(this.tableName, 'zip_code');
    await queryRunner.dropColumn(this.tableName, 'street_address');
    await queryRunner.dropColumn(this.tableName, 'state');
    await queryRunner.dropColumn(this.tableName, 'date_of_birth');
    await queryRunner.dropColumn(this.tableName, 'terminated_at');
  }
}
