import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddRemaingingFieldInDrivers1747745672425
  implements MigrationInterface
{
  private readonly tableName = 'drivers';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns(this.tableName, [
      new TableColumn({
        name: 'job_id',
        type: 'int',
        isNullable: true,
      }),
      new TableColumn({
        name: 'business_id',
        type: 'int',
        isNullable: true,
      }),
    ]);

    await queryRunner.createForeignKeys(this.tableName, [
      new TableForeignKey({
        columnNames: ['job_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'jobs',
        onDelete: 'SET NULL',
      }),
      new TableForeignKey({
        columnNames: ['business_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'driver_business',
        onDelete: 'SET NULL',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      const jobForeignKey = table.foreignKeys.find(
        (fk) => fk.columnNames.indexOf('job_id') !== -1,
      );
      if (jobForeignKey) {
        await queryRunner.dropForeignKey(this.tableName, jobForeignKey);
      }

      const businessForeignKey = table.foreignKeys.find(
        (fk) => fk.columnNames.indexOf('business_id') !== -1,
      );
      if (businessForeignKey) {
        await queryRunner.dropForeignKey(this.tableName, businessForeignKey);
      }

      await queryRunner.dropColumns(this.tableName, ['job_id', 'business_id']);
    }
  }
}
