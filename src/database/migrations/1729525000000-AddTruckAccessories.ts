import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddTruckAccessories1729525000000 implements MigrationInterface {
  private readonly tableName = 'trucks';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'has_cargo_straps',
        type: 'boolean',
        default: false,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'has_pallet_jack',
        type: 'boolean',
        default: false,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'has_dolley',
        type: 'boolean',
        default: false,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'has_furniture_pads_blankets',
        type: 'boolean',
        default: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'has_furniture_pads_blankets');
    await queryRunner.dropColumn(this.tableName, 'has_dolley');
    await queryRunner.dropColumn(this.tableName, 'has_pallet_jack');
    await queryRunner.dropColumn(this.tableName, 'has_cargo_straps');
  }
}
