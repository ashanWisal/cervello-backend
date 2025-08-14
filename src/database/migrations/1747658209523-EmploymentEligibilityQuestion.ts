import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class EmploymentEligibilityQuestion1747658209523
  implements MigrationInterface
{
  private readonly tableName = 'employment_eligibility_questions';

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
          { name: 'user_role', type: 'varchar', isNullable: false },
          { name: 'country_origin', type: 'varchar', isNullable: false },
          {
            name: 'is_able_to_work_in_usa',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_able_to_pass_employment_urinalysis',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'have_any_medical_condition_disturbing_for_job',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'have_clean_driving_record',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_able_to_lift_50lbs',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_able_to_work_abroad',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_able_to_sit_for_long_period',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_able_to_read_write_speak_english',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_willing_to_work_in_night_or_irregular',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_having_experience_with_hazardous_materials',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_having_experience_with_refrigerated_transportation',
            type: 'boolean',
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
          { name: 'deleted_at', type: 'timestamp', isNullable: true },
        ],
        foreignKeys: [
          {
            columnNames: ['user_id'],
            referencedColumnNames: ['id'],
            referencedTableName: 'users',
            onDelete: 'CASCADE',
          },
        ],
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
