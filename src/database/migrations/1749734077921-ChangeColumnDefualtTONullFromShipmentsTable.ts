import { DefaultStatusEnum } from '@app/shared/enums/default-status.enum';
import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class ChangeColumnDefualtTONullFromShipmentsTable1749734077921
  implements MigrationInterface
{
  private readonly tableName = 'shipments';
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.changeColumn(
      this.tableName,
      'is_negotiating',
      new TableColumn({
        name: 'is_negotiating',
        type: 'enum',
        enum: Object.keys(DefaultStatusEnum),
        isNullable: true,
        default: null,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.changeColumn(
      this.tableName,
      'is_negotiating',
      new TableColumn({
        name: 'is_negotiating',
        type: 'enum',
        enum: Object.keys(DefaultStatusEnum),
        isNullable: false,
      }),
    );
  }
}
