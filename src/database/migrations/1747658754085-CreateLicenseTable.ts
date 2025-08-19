import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { LicenseTypeEnum } from '@app/shared/enums/license-type.enum';
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateLicenseTable1747658754085 implements MigrationInterface {
  private readonly tableName = 'licenses';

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
            enum: Object.values(UserRoleEnum),
            isNullable: false,
          },
          {
            name: 'license_type',
            type: 'enum',
            enum: Object.values(LicenseTypeEnum),
            isNullable: false,
          },
          {
            name: 'license_country',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'cdl_class_type',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'cdl_experience',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'license_state',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'license_number',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'license_expiry_date',
            type: 'date',
            isNullable: false,
          },
          {
            name: 'license_front_image',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'license_back_image',
            type: 'varchar',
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
