import { OtpTypeEnum } from '@app/shared/enums/otp-type.enum';
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateOtpTable1748955811714 implements MigrationInterface {
  private readonly tableName = 'otps';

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
            isNullable: true,
          },
          {
            name: 'email',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'otp_code',
            type: 'int',
            isNullable: false,
          },
          {
            name: 'otp_type',
            type: 'enum',
            enum: Object.values(OtpTypeEnum),
            isNullable: true,
          },
          {
            name: 'is_otp_used',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'otp_expiry_time',
            type: 'timestamp',
            length: '6',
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
      await queryRunner.dropTable(table);
    }
  }
}
