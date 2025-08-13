import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateQuotationTable1754649305535 implements MigrationInterface {
  private readonly tableName = 'quotations';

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
            name: 'shipment_id',
            type: 'int',
            isNullable: true,
<<<<<<< HEAD
=======
          },
          {
            name: 'chat_room_id',
            type: 'bigint',
            isNullable: true,
          },
          {
            name: 'created_by_user_id',
            type: 'int',
            isNullable: true,
>>>>>>> 602ec45 (Message Migration Fixed)
          },
          {
            name: 'amount',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'version',
            type: 'int',
            default: 1,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'SUPERSEDED'],
            default: "'PENDING'",
          },
          {
            name: 'is_accepted',
            type: 'boolean',
            default: false,
          },
          {
            name: 'is_expired',
            type: 'boolean',
            default: false,
          },
          {
            name: 'expires_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'accepted_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'accepted_by_user_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'notes',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
    );

    // Add foreign key for shipment (Many quotations can reference one shipment)
    const hasShipmentsTable = await queryRunner.hasTable('shipments');
    if (hasShipmentsTable) {
      await queryRunner.createForeignKey(
        this.tableName,
        new TableForeignKey({
          columnNames: ['shipment_id'],
          referencedColumnNames: ['id'],
          referencedTableName: 'shipments',
          onDelete: 'SET NULL',
        }),
      );
    }

    // Add foreign key for chat room (Many quotations can belong to one chat room)
    const hasChatRoomsTable = await queryRunner.hasTable('chat_rooms');
    if (hasChatRoomsTable) {
      await queryRunner.createForeignKey(
        this.tableName,
        new TableForeignKey({
          columnNames: ['chat_room_id'],
          referencedColumnNames: ['id'],
          referencedTableName: 'chat_rooms',
          onDelete: 'CASCADE',
        }),
      );
    }

    // Add foreign key for created_by_user
    const hasUsersTable = await queryRunner.hasTable('users');
    if (hasUsersTable) {
      await queryRunner.createForeignKey(
        this.tableName,
        new TableForeignKey({
          columnNames: ['created_by_user_id'],
          referencedColumnNames: ['id'],
          referencedTableName: 'users',
          onDelete: 'SET NULL',
        }),
      );

      // Add foreign key for accepted_by_user
      await queryRunner.createForeignKey(
        this.tableName,
        new TableForeignKey({
          columnNames: ['accepted_by_user_id'],
          referencedColumnNames: ['id'],
          referencedTableName: 'users',
          onDelete: 'SET NULL',
        }),
      );
    }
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
