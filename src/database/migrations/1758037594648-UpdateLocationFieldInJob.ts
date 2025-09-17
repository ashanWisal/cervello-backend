import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class UpdateLocationFieldInJob1758037594648
  implements MigrationInterface
{
  private readonly tableName = 'jobs';
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop the location column if it exists
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      const locationColumn = table.findColumnByName('location');
      if (locationColumn) {
        await queryRunner.query(
          `ALTER TABLE ${this.tableName} DROP COLUMN location`,
        );
      }
    }

    // Check if region_id column already exists
    const updatedTable = await queryRunner.getTable(this.tableName);
    if (updatedTable) {
      const regionIdColumn = updatedTable.findColumnByName('region_id');

      if (!regionIdColumn) {
        // Add region_id column only if it doesn't exist
        await queryRunner.addColumn(
          this.tableName,
          new TableColumn({
            name: 'region_id',
            type: 'int',
            isNullable: false,
          }),
        );
      } else {
        // If column exists but is nullable, make it NOT NULL
        await queryRunner.query(
          `ALTER TABLE ${this.tableName} MODIFY COLUMN region_id INT NOT NULL`,
        );
      }

      // Check if foreign key already exists
      const finalTable = await queryRunner.getTable(this.tableName);
      if (finalTable) {
        const existingForeignKey = finalTable.foreignKeys.find(
          (fk) => fk.columnNames.indexOf('region_id') !== -1,
        );

        if (!existingForeignKey) {
          // Clean up orphaned region_id values first
          await queryRunner.query(`
            UPDATE ${this.tableName} 
            SET region_id = (SELECT MIN(id) FROM regions) 
            WHERE region_id NOT IN (SELECT id FROM regions)
          `);

          // Now add foreign key constraint
          await queryRunner.createForeignKey(
            this.tableName,
            new TableForeignKey({
              columnNames: ['region_id'],
              referencedColumnNames: ['id'],
              referencedTableName: 'regions',
              onDelete: 'RESTRICT',
            }),
          );
        }
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Get the table to find the foreign key
    const table = await queryRunner.getTable(this.tableName);
    if (table) {
      const regionForeignKey = table.foreignKeys.find(
        (fk) => fk.columnNames.indexOf('region_id') !== -1,
      );
      if (regionForeignKey) {
        await queryRunner.dropForeignKey(this.tableName, regionForeignKey);
      }
    }

    // Drop the region_id column
    await queryRunner.dropColumn(this.tableName, 'region_id');

    // Add back the location column
    await queryRunner.query(
      `ALTER TABLE ${this.tableName} ADD COLUMN location VARCHAR(255) NOT NULL`,
    );
  }
}
