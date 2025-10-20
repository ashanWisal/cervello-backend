import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnsToEmplmntExpTable1760990416515
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'employment_experiences',
      new TableColumn({
        name: 'reason_for_leaving',
        type: 'varchar',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('employment_experience', 'reason_for_leaving');
  }
}
