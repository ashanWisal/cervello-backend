import { NegotiationStateEnum } from '@modules/shipment/enums/negotiation-state.enum';
import { NegotiationEnum } from '@modules/shipment/enums/negotiation-status.enum';
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateShipmentsTable1747730265190 implements MigrationInterface {
  private readonly tableName = 'shipments';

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
          { name: 'pickup_location_id', type: 'int', isNullable: false },
          { name: 'reference_number', type: 'varchar', isNullable: true },
          { name: 'pickup_country', type: 'varchar', isNullable: true },
          { name: 'pickup_location', type: 'varchar', isNullable: true },
          { name: 'drop_off_location', type: 'varchar', isNullable: true },
          { name: 'drop_off_country', type: 'varchar', isNullable: true },
          { name: 'pickup_company_name', type: 'varchar', isNullable: true },
          { name: 'drop_off_company_name', type: 'varchar', isNullable: true },
          { name: 'total_pieces', type: 'int', isNullable: true },
          {
            name: 'total_weight',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'total_volume',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'loading_meters',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          { name: 'pickup_date', type: 'timestamp', isNullable: true },
          {
            name: 'quote_amount',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'width',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'accessorial_charges',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'total_amount',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'tax',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          { name: 'quotation_manager_id', type: 'int', isNullable: true },
          {
            name: 'negotiation_state',
            type: 'enum',
            enum: Object.values(NegotiationStateEnum),
            isNullable: false,
            default: `'${NegotiationStateEnum.PENDING}'`,
          },
          {
            name: 'negotiating_status',
            type: 'enum',
            enum: Object.values(NegotiationEnum),
            isNullable: false,
            default: `'${NegotiationEnum.SUBMITTED}'`,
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
      }),
    );

    await queryRunner.createForeignKeys(this.tableName, [
      new TableForeignKey({
        columnNames: ['pickup_location_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'regions',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['quotation_manager_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'quote_managers',
        onDelete: 'CASCADE',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const foreignKey of table.foreignKeys?.filter((fk) =>
        ['pickup_location_id', 'quotation_manager_id'].includes(fk.name),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
