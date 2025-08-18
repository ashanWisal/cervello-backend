import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateUserTable1747408542539 implements MigrationInterface {
  private readonly tableName = 'users';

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
            name: 'role_id',
            type: 'int',
          },
          {
            name: 'region_id',
            type: 'int',
            isNullable: false,
          },
          {
            name: 'email',
            type: 'varchar(255)',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'security_level',
            type: 'varchar(255)',
            isNullable: true,
          },
          {
            name: 'job_title',
            type: 'varchar(255)',
            isNullable: true,
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
          },
          {
            name: 'password',
            type: 'varchar(255)',
            isNullable: false,
          },
          {
            name: 'phone',
            type: 'varchar(255)',
            isNullable: true,
          },
          {
            name: 'full_name',
            type: 'varchar(255)',
            isNullable: true,
          },
          {
            name: 'date_of_birth',
            type: 'date',
            isNullable: true,
          },
          {
            name: 'gender',
            type: 'varchar(255)',
            isNullable: true,
          },
          {
            name: 'ssn',
            type: 'varchar(255)',
            isNullable: true,
          },
          {
            name: 'country',
            type: 'varchar(255)',
            isNullable: true,
          },
          {
            name: 'city',
            type: 'varchar(255)',
            isNullable: true,
          },
          {
            name: 'test',
            type: 'varchar(255)',
            isNullable: true,
          },
          {
            name: 'is_verified',
            type: 'boolean',
            default: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            isNullable: false,
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            isNullable: false,
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'deleted_at',
            type: 'timestamp',
            isNullable: true,
          },
        ],
        foreignKeys: [
          {
            columnNames: ['role_id'],
            referencedColumnNames: ['id'],
            referencedTableName: 'roles',
          },
          {
            columnNames: ['region_id'],
            referencedColumnNames: ['id'],
            referencedTableName: 'regions',
          },
        ],
        uniques: [
          {
            columnNames: ['email'],
          },
        ],
      }),
    );
  }
  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const foreignKey of table.foreignKeys?.filter((fk) =>
        ['role_id', 'region_id'].includes(fk.name),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
