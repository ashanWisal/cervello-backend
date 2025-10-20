import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnsToDriversTable1760988057816
  implements MigrationInterface
{
  private readonly tableName = 'drivers';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'businessRegistrationNumber',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'operatingAuthorityNumber',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'insuranceProof',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'vehicleRegistration',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'maintenanceLogs',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'leaseAgreement',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'companyName',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'employmentEligibilityForm',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'payrollForm',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'businessRegistrationNumber');
    await queryRunner.dropColumn(this.tableName, 'operatingAuthorityNumber');
    await queryRunner.dropColumn(this.tableName, 'insuranceProof');
    await queryRunner.dropColumn(this.tableName, 'vehicleRegistration');
    await queryRunner.dropColumn(this.tableName, 'maintenanceLogs');
    await queryRunner.dropColumn(this.tableName, 'leaseAgreement');
    await queryRunner.dropColumn(this.tableName, 'companyName');
    await queryRunner.dropColumn(this.tableName, 'employmentEligibilityForm');
    await queryRunner.dropColumn(this.tableName, 'payrollForm');
  }
}
