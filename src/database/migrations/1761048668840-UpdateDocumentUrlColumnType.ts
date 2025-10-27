import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateDocumentUrlColumnType1761048668840
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE chat_messages 
            MODIFY COLUMN document_url LONGTEXT
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE chat_messages 
            MODIFY COLUMN document_url VARCHAR(255)
        `);
  }
}
