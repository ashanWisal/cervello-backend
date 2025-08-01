import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreaeDispatcherTable1747665883289 implements MigrationInterface {
  private readonly tableName = 'dispatchers';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: this.tableName,
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          { name: 'user_id', type: 'int', isNullable: false },
          { name: 'created_by', type: 'int', isNullable: false },
          {
            name: 'date_of_joining',
            type: 'date',
            isNullable: false,
          },
          {
            name: 'highest_education',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'is_refused_or_failed_drug_test',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'drug_test_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'past_employment_experience_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'license_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'employment_eligibility_questions_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'deleted_at',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
    );

    await queryRunner.createForeignKeys(this.tableName, [
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['drug_test_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'drug_tests',
        onDelete: 'SET NULL',
      }),
      new TableForeignKey({
        columnNames: ['past_employment_experience_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'employment_experiences',
        onDelete: 'SET NULL',
      }),
      new TableForeignKey({
        columnNames: ['license_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'licenses',
        onDelete: 'SET NULL',
      }),
      new TableForeignKey({
        columnNames: ['employment_eligibility_questions_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'employment_eligibility_questions',
        onDelete: 'SET NULL',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const foreignKey of table.foreignKeys?.filter((fk) =>
        [
          'user_id',
          'created_by',
          'employment_eligibility_questions_id',
          'license_id',
          'past_employment_experience_id',
          'drug_test_id',
        ].includes(fk.name),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
