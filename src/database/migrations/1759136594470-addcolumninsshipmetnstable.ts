import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class Addcolumninsshipmetnstable1759136594470
  implements MigrationInterface
{
  private readonly tableName = 'shipments';
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns(this.tableName, [
      new TableColumn({
        name: 'pickup_port',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'drop_off_port',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'shipper_name',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'shipper_phone',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'shipper_email',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'receiver_name',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'receiver_phone',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'receiver_email',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'mode_of_transit',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'shipping_container_type',
        type: 'varchar',
        isNullable: true,
      }),
      new TableColumn({
        name: 'delivery_date',
        type: 'timestamp',
        isNullable: true,
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'pickup_port');
    await queryRunner.dropColumn(this.tableName, 'drop_off_port');
    await queryRunner.dropColumn(this.tableName, 'shipper_name');
    await queryRunner.dropColumn(this.tableName, 'shipper_phone');
    await queryRunner.dropColumn(this.tableName, 'shipper_email');
    await queryRunner.dropColumn(this.tableName, 'receiver_name');
    await queryRunner.dropColumn(this.tableName, 'receiver_phone');
    await queryRunner.dropColumn(this.tableName, 'receiver_email');
    await queryRunner.dropColumn(this.tableName, 'mode_of_transit');
    await queryRunner.dropColumn(this.tableName, 'shipping_container_type');
    await queryRunner.dropColumn(this.tableName, 'delivery_date');
  }
}
