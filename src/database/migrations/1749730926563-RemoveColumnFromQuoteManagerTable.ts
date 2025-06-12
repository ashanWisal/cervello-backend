import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class RemoveColumnFromQuoteManagerTable1749730926563
  implements MigrationInterface
{
  private readonly tableName = 'quote_managers';
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      const columnsToRemove = [
        'employment_eligibility_questions_id',
        'license_id',
        'drug_test_id',
        'past_employment_experience_id',
      ];

      for (const columnName of columnsToRemove) {
        const foreignKey = table.foreignKeys.find((fk) =>
          fk.columnNames.includes(columnName),
        );

        if (foreignKey) {
          await queryRunner.dropForeignKey(this.tableName, foreignKey);
        }

        const columnExists = table.columns.find(
          (col) => col.name === columnName,
        );
        if (columnExists) {
          await queryRunner.dropColumn(this.tableName, columnName);
        }
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'employment_eligibility_questions_id',
        type: 'int',
        isNullable: true,
      }),
    );
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'license_id',
        type: 'int',
        isNullable: true,
      }),
    );
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'drug_test_id',
        type: 'int',
        isNullable: true,
      }),
    );
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'past_employment_experience_id',
        type: 'int',
        isNullable: true,
      }),
    );

    await queryRunner.createForeignKey(
      this.tableName,
      new TableForeignKey({
        columnNames: ['employment_eligibility_questions_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'employment_eligibility_questions',
        onDelete: 'SET NULL',
      }),
    );
    await queryRunner.createForeignKey(
      this.tableName,
      new TableForeignKey({
        columnNames: ['license_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'licenses',
        onDelete: 'SET NULL',
      }),
    );
    await queryRunner.createForeignKey(
      this.tableName,
      new TableForeignKey({
        columnNames: ['drug_test_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'drug_tests',
        onDelete: 'SET NULL',
      }),
    );
    await queryRunner.createForeignKey(
      this.tableName,
      new TableForeignKey({
        columnNames: ['past_employment_experience_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'employment_experiences',
        onDelete: 'SET NULL',
      }),
    );
  }
}
