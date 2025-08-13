import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateChatRoomParticipantsTable1748445600001
  implements MigrationInterface
{
  private readonly tableName = 'chat_room_participants';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: this.tableName,
        columns: [
          {
            name: 'id',
            type: 'int',
            unsigned: true,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          { name: 'chat_room_id', type: 'int', unsigned: true },
          { name: 'user_id', type: 'int' },
          {
            name: 'role',
            isNullable: true,
            type: 'enum',
            enum: Object.values(UserRoleEnum),
          },
          {
            name: 'joined_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
    );

    await queryRunner.createForeignKeys(this.tableName, [
      new TableForeignKey({
        columnNames: ['chat_room_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'chat_rooms',
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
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
