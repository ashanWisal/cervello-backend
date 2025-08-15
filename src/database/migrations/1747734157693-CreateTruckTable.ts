import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';
export class CreateTruckTable1747734157693 implements MigrationInterface {
  private readonly tableName = 'trucks';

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
          { name: 'created_by', type: 'int', isNullable: false },
          { name: 'updated_by', type: 'int', isNullable: true },
          { name: 'assigned_driver_id', type: 'int', isNullable: true },
          {
            name: 'truck_type',
            type: 'enum',
            enum: ['semi', 'box', 'flatbed', 'refrigerated'],
            isNullable: false,
          },
          {
            name: 'trailer_type',
            type: 'enum',
            enum: ['dry van', 'tanker', 'lowboy'],
            isNullable: false,
          },
          {
            name: 'transmission',
            type: 'enum',
            enum: ['manual', 'automatic'],
            isNullable: false,
          },
          {
            name: 'availability_status',
            type: 'enum',
            enum: ['available', 'in-use', 'under maintenance'],
            isNullable: false,
          },
          { name: 'truck_reg_no', type: 'varchar', isNullable: false },
          { name: 'make', type: 'varchar', isNullable: false },
          { name: 'interior_unit', type: 'varchar', isNullable: false },
          { name: 'interior_length', type: 'decimal', isNullable: false },
          { name: 'interior_width', type: 'decimal', isNullable: false },
          { name: 'interior_height', type: 'decimal', isNullable: false },
          { name: 'exterior_unit', type: 'varchar', isNullable: false },
          { name: 'exterior_length', type: 'decimal', isNullable: false },
          { name: 'exterior_width', type: 'decimal', isNullable: false },
          { name: 'exterior_height', type: 'decimal', isNullable: false },
          { name: 'model', type: 'varchar', isNullable: false },
          { name: 'year', type: 'int', isNullable: false },
          { name: 'is_drop_trailer', type: 'boolean', default: false },
          { name: 'has_chains', type: 'boolean', default: false },
          { name: 'has_doubles', type: 'boolean', default: false },
          { name: 'is_lift_gate', type: 'boolean', default: false },
          { name: 'has_traps', type: 'boolean', default: false },
          { name: 'has_carbon_complaint', type: 'boolean', default: false },
          { name: 'is_company_vehicle', type: 'boolean', default: false },
          { name: 'is_conestoga', type: 'boolean', default: false },
          { name: 'can_float', type: 'boolean', default: false },
          { name: 'has_material_equipment', type: 'boolean', default: false },
          { name: 'has_sand_blower', type: 'boolean', default: false },
          { name: 'other', type: 'text', isNullable: true },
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
        columnNames: ['created_by'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['updated_by'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
      new TableForeignKey({
        columnNames: ['assigned_driver_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'drivers',
        onDelete: 'SET NULL',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const foreignKey of table.foreignKeys?.filter((fk) =>
        ['created_by', 'updated_by', 'assigned_driver_id'].includes(fk.name),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
