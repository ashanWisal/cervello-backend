import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnInShipmentsTable1750151427282
  implements MigrationInterface
{
  private readonly tableName = 'shipments';
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'width',
        type: 'decimal',
        precision: 10,
        scale: 2,
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'width');
  }
}
