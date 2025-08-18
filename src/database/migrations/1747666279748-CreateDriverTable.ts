import { DriverAvailabiityEnum } from '@app/modules/driver/Enums/driver-availability';
import { DriverEntityTypeEnum } from '@app/modules/driver/Enums/driver-entity-type.enum';
import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateDriverTable1747666279748 implements MigrationInterface {
  private readonly tableName = 'drivers';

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
          { name: 'approved_by_id', type: 'int', isNullable: true },
          {
            name: 'driver_type',
            type: 'enum',
            enum: Object.values(DriverTypeEnum),
            isNullable: false,
          },
          {
            name: 'availability_status',
            type: 'enum',
            enum: Object.values(DriverAvailabiityEnum),
            isNullable: false,
          },
          {
            name: 'is_partner',
            type: 'boolean',
            isNullable: false,
            default: false,
          },
          {
            name: 'having_sayrate_business',
            type: 'boolean',
            isNullable: true,
          },
          { name: 'dot_number', type: 'varchar', isNullable: true },
          { name: 'mc_number', type: 'varchar', isNullable: true },
          {
            name: 'entity_type',
            type: 'enum',
            enum: Object.values(DriverEntityTypeEnum),
            isNullable: false,
          },
          { name: 'ddb_number', type: 'varchar', isNullable: true },
          { name: 'mc_authority_number', type: 'varchar', isNullable: true },
          { name: 'scae', type: 'varchar', isNullable: true },
          { name: 'fedral_id', type: 'varchar', isNullable: true },
          { name: 'surety_company', type: 'varchar', isNullable: true },
          { name: 'police_number', type: 'varchar', isNullable: true },
          {
            name: 'emergency_contact_number',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'emergency_contact_relation',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'highest_level_of_education',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'type_of_max_motor_vehicle_record',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'no_of_years_max_motor_vehicle_record',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'is_released_or_failed_drug_test',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_partner_with_cervello',
            type: 'boolean',
            isNullable: false,
          },
          { name: 'is_approved', type: 'boolean', isNullable: false },
          { name: 'created_by_id', type: 'int', isNullable: true }, // New column added

          { name: 'is_company_employee', type: 'boolean', isNullable: false },
          { name: 'is_active', type: 'boolean', isNullable: false },
          {
            name: 'is_able_to_Work_in_USA',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'is_able_to_Work_abroad',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'can_handle_endorsement_hazardous_material',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'can_handle_endorsement_tank_vehicles',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'can_handle_endorsement_passengers_vehicle',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'can_handle_endorsement_school_bus',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'can_handle_endorsement_double_type_trailers',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'can_handle_endorsement_tank_and_hazardous',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'can_handle_endorsement_mammal',
            type: 'boolean',
            isNullable: false,
          },
          {
            name: 'can_handle_endorsement_automatic',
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
      }),
    );

    await queryRunner.createForeignKeys(this.tableName, [
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['approved_by_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
      new TableForeignKey({
        columnNames: ['created_by_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'drivers', // References the same table
        onDelete: 'SET NULL',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const foreignKey of table.foreignKeys?.filter((fk) =>
        ['user_id', 'approved_by_id'].includes(fk.name),
      )) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
      await queryRunner.dropTable(table, true);
    }
  }
}
