import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateCustomerTable1747649007834 implements MigrationInterface {
  private readonly tableName = 'customers';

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
          { name: 'USDOT', type: 'varchar', length: '255', isNullable: true },
          { name: 'EIN', type: 'varchar', length: '255', isNullable: true },
          {
            name: 'company_name',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'business_name',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'company_email',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'company_phone',
            type: 'varchar',
            length: '20',
            isNullable: true,
          },
          {
            name: 'business_type',
            type: 'varchar',
            length: '50',
            isNullable: true,
          },
          { name: 'tax_id', type: 'varchar', length: '255', isNullable: true },
          {
            name: 'entity_type',
            type: 'varchar',
            length: '50',
            isNullable: true,
          },
          {
            name: 'website_url',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          { name: 'location', type: 'text', isNullable: true },
          {
            name: 'billing_address_is_same_as_al',
            type: 'boolean',
            default: false,
          },
          {
            name: 'billing_address_line1',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'billing_address_line2',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'billing_address_line3',
            type: 'varchar',
            length: '255',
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
