import { MigrationInterface, QueryRunner } from 'typeorm';

export class RedesignQuotationSchema1754910052368
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop existing unique constraints first
    try {
      await queryRunner.query(
        `ALTER TABLE quotations DROP FOREIGN KEY FK_quotations_shipment_id`,
      );
    } catch (error) {
      console.log('Foreign key constraint might not exist:', error.message);
    }

    try {
      await queryRunner.query(
        `DROP INDEX REL_quotations_shipment_id ON quotations`,
      );
    } catch (error) {
      console.log('Unique index might not exist:', error.message);
    }

    try {
      await queryRunner.query(
        `ALTER TABLE chat_messages DROP FOREIGN KEY FK_chat_messages_quotation_id`,
      );
    } catch (error) {
      console.log('FK constraint might not exist:', error.message);
    }

    try {
      await queryRunner.query(
        `DROP INDEX REL_3b10ebeb973606234a39c96435 ON chat_messages`,
      );
    } catch (error) {
      console.log('Unique constraint might not exist:', error.message);
    }

    // Add new columns to quotations table
    await queryRunner.query(`
            ALTER TABLE quotations 
            ADD COLUMN chat_room_id INT UNSIGNED DEFAULT NULL,
            ADD COLUMN created_by_user_id INT DEFAULT NULL,
            ADD COLUMN version INT DEFAULT 1,
            ADD COLUMN status ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'SUPERSEDED') DEFAULT 'PENDING',
            ADD COLUMN accepted_by_user_id INT DEFAULT NULL,
            ADD COLUMN notes TEXT DEFAULT NULL
        `);

    // Create proper foreign keys (without unique constraints)
    await queryRunner.query(`
            ALTER TABLE quotations 
            ADD CONSTRAINT FK_quotations_shipment_id 
            FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE SET NULL
        `);

    await queryRunner.query(`
            ALTER TABLE quotations 
            ADD CONSTRAINT FK_quotations_chat_room_id 
            FOREIGN KEY (chat_room_id) REFERENCES chat_rooms(id) ON DELETE CASCADE
        `);

    await queryRunner.query(`
            ALTER TABLE quotations 
            ADD CONSTRAINT FK_quotations_created_by_user_id 
            FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL
        `);

    await queryRunner.query(`
            ALTER TABLE quotations 
            ADD CONSTRAINT FK_quotations_accepted_by_user_id 
            FOREIGN KEY (accepted_by_user_id) REFERENCES users(id) ON DELETE SET NULL
        `);

    // Update chat_messages to remove unique constraint on quotation_id
    await queryRunner.query(`
            ALTER TABLE chat_messages 
            ADD CONSTRAINT FK_chat_messages_quotation_id 
            FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE SET NULL
        `);

    // Create indexes for performance (non-unique)
    await queryRunner.query(
      `CREATE INDEX IDX_quotations_shipment_id ON quotations(shipment_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX IDX_quotations_chat_room_id ON quotations(chat_room_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX IDX_quotations_status ON quotations(status)`,
    );
    await queryRunner.query(
      `CREATE INDEX IDX_chat_messages_quotation_id ON chat_messages(quotation_id)`,
    );

    // Update existing data
    await queryRunner.query(`
            UPDATE quotations q 
            JOIN chat_messages cm ON cm.quotation_id = q.id 
            JOIN chat_rooms cr ON cm.chat_room_id = cr.id 
            SET q.chat_room_id = cr.id, 
                q.created_by_user_id = cm.sender_id
            WHERE q.chat_room_id IS NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop new indexes
    await queryRunner.query(
      `DROP INDEX IDX_quotations_shipment_id ON quotations`,
    );
    await queryRunner.query(
      `DROP INDEX IDX_quotations_chat_room_id ON quotations`,
    );
    await queryRunner.query(`DROP INDEX IDX_quotations_status ON quotations`);
    await queryRunner.query(
      `DROP INDEX IDX_chat_messages_quotation_id ON chat_messages`,
    );

    // Drop new foreign keys
    await queryRunner.query(
      `ALTER TABLE quotations DROP FOREIGN KEY FK_quotations_shipment_id`,
    );
    await queryRunner.query(
      `ALTER TABLE quotations DROP FOREIGN KEY FK_quotations_chat_room_id`,
    );
    await queryRunner.query(
      `ALTER TABLE quotations DROP FOREIGN KEY FK_quotations_created_by_user_id`,
    );
    await queryRunner.query(
      `ALTER TABLE quotations DROP FOREIGN KEY FK_quotations_accepted_by_user_id`,
    );
    await queryRunner.query(
      `ALTER TABLE chat_messages DROP FOREIGN KEY FK_chat_messages_quotation_id`,
    );

    // Drop new columns
    await queryRunner.query(`
            ALTER TABLE quotations 
            DROP COLUMN chat_room_id,
            DROP COLUMN created_by_user_id,
            DROP COLUMN version,
            DROP COLUMN status,
            DROP COLUMN accepted_by_user_id,
            DROP COLUMN notes
        `);

    // Restore original unique constraints (optional - only if you want to go back)
    await queryRunner.query(`
            ALTER TABLE quotations 
            ADD CONSTRAINT FK_quotations_shipment_id 
            FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE SET NULL
        `);

    await queryRunner.query(
      `CREATE UNIQUE INDEX REL_quotations_shipment_id ON quotations(shipment_id)`,
    );
  }
}
