import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddColumnsToDriverTable1760972478226
  implements MigrationInterface
{
  private readonly tableName = 'drivers';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'emergency_contact_name',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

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

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'mvr_check',
        type: 'tinyint',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'mvr_doc',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'drug_concent_check',
        type: 'tinyint',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'drug_concent_doc',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'medical_card',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'medical_card_expiry',
        type: 'date',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'equipment_experience',
        type: 'text',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'emergency_contact_name');
    await queryRunner.dropColumn(this.tableName, 'businessRegistrationNumber');
    await queryRunner.dropColumn(this.tableName, 'operatingAuthorityNumber');
    await queryRunner.dropColumn(this.tableName, 'insuranceProof');
    await queryRunner.dropColumn(this.tableName, 'vehicleRegistration');
    await queryRunner.dropColumn(this.tableName, 'maintenanceLogs');
    await queryRunner.dropColumn(this.tableName, 'leaseAgreement');
    await queryRunner.dropColumn(this.tableName, 'companyName');
    await queryRunner.dropColumn(this.tableName, 'employmentEligibilityForm');
    await queryRunner.dropColumn(this.tableName, 'payrollForm');
    await queryRunner.dropColumn(this.tableName, 'equipment_experience');
    await queryRunner.dropColumn(this.tableName, 'medical_card_expiry');
    await queryRunner.dropColumn(this.tableName, 'medical_card');
    await queryRunner.dropColumn(this.tableName, 'drug_concent_doc');
    await queryRunner.dropColumn(this.tableName, 'drug_concent_check');
    await queryRunner.dropColumn(this.tableName, 'mvr_doc');
    await queryRunner.dropColumn(this.tableName, 'mvr_check');
  }
}
