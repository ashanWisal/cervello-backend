import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddProfleImageInUsersTable1747997761388
  implements MigrationInterface
{
  private readonly tableName = 'users';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'profile_image',
        type: 'string',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'profile_image');
  }
}
