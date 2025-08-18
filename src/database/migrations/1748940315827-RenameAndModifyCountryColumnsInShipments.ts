import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class RenameAndModifyCountryColumnsInShipments1747810000000
  implements MigrationInterface
{
  private readonly tableName = 'shipments';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);

    const pickupForeignKey = table?.foreignKeys.find((fk) =>
      fk.columnNames.includes('pickup_location_id'),
    );
    if (pickupForeignKey) {
      await queryRunner.dropForeignKey(this.tableName, pickupForeignKey);
    }

    await queryRunner.renameColumn(
      this.tableName,
      'pickup_location_id',
      'pickup_country_id',
    );
    await queryRunner.dropColumn(this.tableName, 'pickup_country');
    await queryRunner.renameColumn(
      this.tableName,
      'drop_off_country',
      'drop_off_country_id',
    );

    await queryRunner.changeColumn(
      this.tableName,
      'pickup_country_id',
      new TableColumn({
        name: 'pickup_country_id',
        type: 'int',
        isNullable: false,
      }),
    );

    await queryRunner.changeColumn(
      this.tableName,
      'drop_off_country_id',
      new TableColumn({
        name: 'drop_off_country_id',
        type: 'int',
        isNullable: false,
      }),
    );

    await queryRunner.createForeignKey(
      this.tableName,
      new TableForeignKey({
        columnNames: ['pickup_country_id'],
        referencedTableName: 'regions',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      this.tableName,
      new TableForeignKey({
        columnNames: ['drop_off_country_id'],
        referencedTableName: 'regions',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);

    const keysToDrop = ['pickup_country_id', 'drop_off_country_id'];
    for (const column of keysToDrop) {
      const foreignKey = table?.foreignKeys.find((fk) =>
        fk.columnNames.includes(column),
      );
      if (foreignKey) {
        await queryRunner.dropForeignKey(this.tableName, foreignKey);
      }
    }

    await queryRunner.renameColumn(
      this.tableName,
      'pickup_country_id',
      'pickup_location_id',
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'pickup_country',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.renameColumn(
      this.tableName,
      'drop_off_country_id',
      'drop_off_country',
    );

    await queryRunner.createForeignKey(
      this.tableName,
      new TableForeignKey({
        columnNames: ['pickup_location_id'],
        referencedTableName: 'regions',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }
}
