import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { DrugTestEnum } from '@app/shared/enums/drug-test.enum';
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateDrugTestTable1747663888283 implements MigrationInterface {
  private readonly tableName = 'drug_tests';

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
          {
            name: 'user_id',
            type: 'int',
            isNullable: false,
          },
          {
            name: 'user_role',
            type: 'enum',
            enum: Object.values(UserRoleEnum), // Replace with actual UserRoleEnum values
            isNullable: false,
          },
          {
            name: 'drug_test_positive_results',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'drug_test_explanation',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'is_drug_test_refused',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'drug_test_employer_at_that_time',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'drug_test_date_of_incident',
            type: 'date',
            isNullable: false,
          },
          {
            name: 'drug_test_type_of_test',
            type: 'enum',
            enum: Object.values(DrugTestEnum),
            isNullable: false,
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

    await queryRunner.createForeignKey(
      this.tableName,
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const foreignKey of table.foreignKeys?.filter((fk) =>
        ['user_id'].includes(fk.name),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
