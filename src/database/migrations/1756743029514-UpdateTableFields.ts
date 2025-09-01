import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateTableFields1756743029514 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Update trailer_type enum values in trucks table
    // Change 'dry van' to 'dry-van' to match the enum
    await queryRunner.query(`
            ALTER TABLE trucks 
            MODIFY COLUMN trailer_type ENUM('dry-van', 'tanker', 'lowboy') NOT NULL
        `);

    // Update existing data from 'dry van' to 'dry-van'
    await queryRunner.query(`
            UPDATE trucks 
            SET trailer_type = 'dry-van' 
            WHERE trailer_type = 'dry van'
        `);

    // Rename is_admin column to is_super_admin in admins table
    await queryRunner.query(`
            ALTER TABLE admins 
            CHANGE COLUMN is_admin is_super_admin BOOLEAN NOT NULL DEFAULT FALSE
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert trailer_type enum values back to 'dry van'
    await queryRunner.query(`
            ALTER TABLE trucks 
            MODIFY COLUMN trailer_type ENUM('dry van', 'tanker', 'lowboy') NOT NULL
        `);

    // Update existing data back from 'dry-van' to 'dry van'
    await queryRunner.query(`
            UPDATE trucks 
            SET trailer_type = 'dry van' 
            WHERE trailer_type = 'dry-van'
        `);

    // Revert column name back to is_admin
    await queryRunner.query(`
            ALTER TABLE admins 
            CHANGE COLUMN is_super_admin is_admin BOOLEAN NOT NULL DEFAULT FALSE
        `);
  }
}
