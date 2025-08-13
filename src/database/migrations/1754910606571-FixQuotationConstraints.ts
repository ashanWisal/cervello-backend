import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixQuotationConstraints1754910606571
  implements MigrationInterface
{
  name = 'FixQuotationConstraints1754910606571';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop the foreign key constraint first
    try {
      await queryRunner.query(
        `ALTER TABLE \`quotations\` DROP FOREIGN KEY \`FK_4a1fc525c51c7055ef9edfff360\``,
      );
    } catch (error) {
      console.log('Foreign key constraint might not exist:', error.message);
    }

    // Drop the unique constraint/index
    try {
      await queryRunner.query(
        `ALTER TABLE \`quotations\` DROP INDEX \`REL_4a1fc525c51c7055ef9edfff36\``,
      );
    } catch (error) {
      console.log('Unique index might not exist:', error.message);
    }

    // Re-add the foreign key constraint without unique constraint
    try {
      await queryRunner.query(
        `ALTER TABLE \`quotations\` ADD CONSTRAINT \`FK_4a1fc525c51c7055ef9edfff360\` FOREIGN KEY (\`shipment_id\`) REFERENCES \`shipments\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
      );
    } catch (error) {
      console.log('Foreign key constraint might already exist:', error.message);
    }

    // Add regular index for performance (non-unique)
    try {
      await queryRunner.query(
        `CREATE INDEX \`IDX_4a1fc525c51c7055ef9edfff36\` ON \`quotations\` (\`shipment_id\`)`,
      );
    } catch (error) {
      console.log('Index might already exist:', error.message);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the regular index
    await queryRunner.query(
      `DROP INDEX \`IDX_4a1fc525c51c7055ef9edfff36\` ON \`quotations\``,
    );

    // Drop the foreign key constraint
    await queryRunner.query(
      `ALTER TABLE \`quotations\` DROP FOREIGN KEY \`FK_4a1fc525c51c7055ef9edfff360\``,
    );

    // Re-add the unique constraint/index
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`REL_4a1fc525c51c7055ef9edfff36\` ON \`quotations\` (\`shipment_id\`)`,
    );

    // Re-add the foreign key constraint with unique constraint
    await queryRunner.query(
      `ALTER TABLE \`quotations\` ADD CONSTRAINT \`FK_4a1fc525c51c7055ef9edfff360\` FOREIGN KEY (\`shipment_id\`) REFERENCES \`shipments\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
