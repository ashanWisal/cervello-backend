import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddNewColumnInPackage1759156389113 implements MigrationInterface {
  private readonly tableName = 'packages';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'description',
        type: 'text',
        isNullable: true,
      }),
    );
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'temperature_control_requirements',
        type: 'varchar',
        length: '100',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'special_handling_instructions',
        type: 'varchar',
        isNullable: true,
      }),
    );
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'width_unit',
        type: 'varchar',
        length: '10',
        isNullable: false,
        default: "'m'",
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'length_unit',
        type: 'varchar',
        length: '10',
        isNullable: false,
        default: "'m'",
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'height_unit',
        type: 'varchar',
        length: '10',
        isNullable: false,
        default: "'m'",
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'weight_unit',
        type: 'varchar',
        length: '10',
        isNullable: false,
        default: "'kg'",
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'description');
    await queryRunner.dropColumn(
      this.tableName,
      'temperature_control_requirements',
    );
    await queryRunner.dropColumn(
      this.tableName,
      'special_handling_instructions',
    );
    await queryRunner.dropColumn(this.tableName, 'width_unit');
    await queryRunner.dropColumn(this.tableName, 'length_unit');
    await queryRunner.dropColumn(this.tableName, 'height_unit');
    await queryRunner.dropColumn(this.tableName, 'weight_unit');
  }
}
