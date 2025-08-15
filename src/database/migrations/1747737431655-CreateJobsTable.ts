import { JobTypeEnum } from '@app/modules/job/enums/job-type.enum';
import { JobCategoryEnum } from '@app/modules/job/enums/job-category.enum';
import { JobStatusEnum } from '@app/modules/job/enums/job-status.enum';
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateJobsTable1747737431655 implements MigrationInterface {
  private readonly tableName = 'jobs';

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
          { name: 'posted_by', type: 'int', isNullable: false },
          { name: 'title', type: 'varchar', length: '255', isNullable: false },
          { name: 'description', type: 'text', isNullable: true },
          {
            name: 'status',
            type: 'enum',
            enum: Object.values(JobStatusEnum),
            default: `'${JobStatusEnum.ACTIVE}'`,
          },
          { name: 'location', type: 'varchar', isNullable: false },
          {
            name: 'job',
            type: 'enum',
            enum: Object.values(JobCategoryEnum),
            isNullable: true,
          },
          {
            name: 'job_type',
            type: 'enum',
            enum: Object.values(JobTypeEnum),
            isNullable: true,
          },
          { name: 'experience', type: 'varchar', isNullable: false },
          { name: 'salary', type: 'decimal', isNullable: true },
          {
            name: 'application_start_Date',
            type: 'date',
            isNullable: false,
          },
          {
            name: 'application_end_date',
            type: 'date',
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
        columnNames: ['posted_by'],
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
        ['posted_by'].includes(fk.name),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
