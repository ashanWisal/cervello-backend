import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreatePackageTable1747731204029 implements MigrationInterface {
  private readonly tableName = 'packages';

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
          { name: 'shipment_id', type: 'int', isNullable: false },
          { name: 'package_type', type: 'varchar', isNullable: false },
          { name: 'commodity', type: 'varchar', isNullable: false },
          { name: 'weight', type: 'float', isNullable: false },
          { name: 'length', type: 'float', isNullable: false },
          { name: 'height', type: 'float', isNullable: false },
          { name: 'volume', type: 'float', isNullable: false },
          { name: 'width', type: 'float', isNullable: false },
          { name: 'is_dangerous_good', type: 'boolean', isNullable: false },
          { name: 'un_code', type: 'varchar', isNullable: true },
          { name: 'label_no', type: 'varchar', isNullable: true },
          { name: 'shipping_name', type: 'varchar', isNullable: true },
          { name: 'technical_name', type: 'varchar', isNullable: true },
          { name: 'spl_provision', type: 'varchar', isNullable: true },
          { name: 'tunnel_code', type: 'varchar', isNullable: true },
          { name: 'transport_category', type: 'varchar', isNullable: true },
          { name: 'is_stackable', type: 'boolean', isNullable: false },
          {
            name: 'is_environmentally_hazardous',
            type: 'boolean',
            isNullable: false,
          },
          { name: 'is_waste', type: 'boolean', isNullable: false },
          { name: 'is_limited_quantity', type: 'boolean', isNullable: false },
          {
            name: 'is_empty_uncleaned_pkg',
            type: 'boolean',
            isNullable: false,
          },
          { name: 'pkg_group', type: 'varchar', isNullable: true },
          { name: 'nem', type: 'varchar', isNullable: true },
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
        columnNames: ['shipment_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'shipments',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const foreignKey of table.foreignKeys?.filter((fk) =>
        ['shipment_id'].includes(fk.name),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
