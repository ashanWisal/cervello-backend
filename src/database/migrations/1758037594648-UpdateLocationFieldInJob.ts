import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateLocationFieldInJob1758037594648
  implements MigrationInterface
{
  private readonly tableName = 'jobs';
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE ${this.tableName} DROP COLUMN location`,
    );

    await queryRunner.query(
      `ALTER TABLE ${this.tableName} MODIFY COLUMN region_id INT NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE ${this.tableName} ADD COLUMN location VARCHAR(255) NOT NULL`,
    );

    await queryRunner.query(
      `ALTER TABLE ${this.tableName} MODIFY COLUMN region_id INT NULL`,
    );
  }
}
