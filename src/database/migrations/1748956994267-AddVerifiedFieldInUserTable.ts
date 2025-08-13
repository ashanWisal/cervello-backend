import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddVerifiedFieldInUserTable1748956994267
  implements MigrationInterface
{
  private readonly tableName = 'users';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'is_verified',
        type: 'boolean',
        isNullable: false,
        default: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'is_verified');
  }
}
