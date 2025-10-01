import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateColumnsInTruck1759242173380 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`trucks\` MODIFY \`make\` VARCHAR(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`trucks\` MODIFY \`model\` VARCHAR(255) NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`trucks\` MODIFY \`year\` INT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`trucks\` MODIFY \`year\` INT NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`trucks\` MODIFY \`model\` VARCHAR(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`trucks\` MODIFY \`make\` VARCHAR(255) NOT NULL`,
    );
  }
}
