import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeHigestEducationOptional1757522405622
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Make highest_education optional in hrs table
    await queryRunner.query(`
            ALTER TABLE hrs 
            MODIFY COLUMN highest_education VARCHAR(255) NULL
        `);

    // Make highest_education optional in quote_managers table
    await queryRunner.query(`
            ALTER TABLE quote_managers 
            MODIFY COLUMN highest_education VARCHAR(255) NULL
        `);

    // Make highest_education optional in dispatchers table
    await queryRunner.query(`
            ALTER TABLE dispatchers 
            MODIFY COLUMN highest_education VARCHAR(255) NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert highest_education back to required in hrs table
    await queryRunner.query(`
            ALTER TABLE hrs 
            MODIFY COLUMN highest_education VARCHAR(255) NOT NULL
        `);

    // Revert highest_education back to required in quote_managers table
    await queryRunner.query(`
            ALTER TABLE quote_managers 
            MODIFY COLUMN highest_education VARCHAR(255) NOT NULL
        `);

    // Revert highest_education back to required in dispatchers table
    await queryRunner.query(`
            ALTER TABLE dispatchers 
            MODIFY COLUMN highest_education VARCHAR(255) NOT NULL
        `);
  }
}
