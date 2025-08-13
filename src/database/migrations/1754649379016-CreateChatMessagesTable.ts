import { ChatMessageTypeEnum } from '@app/modules/chat/enums/chat.message.enum';
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateChatMessagesTable1754649379016
  implements MigrationInterface
{
  private readonly tableName = 'chat_messages';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: this.tableName,
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'chat_room_id',
            type: 'bigint',
            unsigned: true,
          },
          {
            name: 'sender_id',
            type: 'int',
            isNullable: false,
          },
          {
            name: 'type',
            type: 'enum',
            enum: Object.values(ChatMessageTypeEnum),
            default: `'${ChatMessageTypeEnum.TEXT}'`,
          },
          {
            name: 'message',
            type: 'text',
          },
          {
            name: 'document_url',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'quotation_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'is_read',
            type: 'boolean',
            default: false,
          },
          {
            name: 'sent_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
    );

    // Create foreign keys
    await queryRunner.createForeignKeys(this.tableName, [
      new TableForeignKey({
        columnNames: ['chat_room_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'chat_rooms',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['sender_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE', // Changed to CASCADE to match entity
      }),
      new TableForeignKey({
        columnNames: ['quotation_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'quotations',
        onDelete: 'SET NULL',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      for (const fk of table.foreignKeys) {
        await queryRunner.dropForeignKey(this.tableName, fk);
      }
      await queryRunner.dropTable(this.tableName);
    }
  }
}
