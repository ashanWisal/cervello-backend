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
        name: 'business_registration_number',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'operating_authority_number',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'insurance_proof',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'vehicle_registration',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'maintenance_logs',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'lease_agreement',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'company_name',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'employment_eligibility_form',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      this.tableName,
      new TableColumn({
        name: 'payroll_form',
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

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'insurance_provider',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'fuel_tax_registration',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'authority_number',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'national_id',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'w9_form',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'drivers',
      new TableColumn({
        name: 'vehicle_roster',
        type: 'varchar',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(this.tableName, 'emergency_contact_name');
    await queryRunner.dropColumn(
      this.tableName,
      'business_registration_number',
    );
    await queryRunner.dropColumn(this.tableName, 'operating_authority_number');
    await queryRunner.dropColumn(this.tableName, 'insurance_proof');
    await queryRunner.dropColumn(this.tableName, 'vehicle_registration');
    await queryRunner.dropColumn(this.tableName, 'maintenance_logs');
    await queryRunner.dropColumn(this.tableName, 'lease_agreement');
    await queryRunner.dropColumn(this.tableName, 'company_name');
    await queryRunner.dropColumn(this.tableName, 'employment_eligibility_form');
    await queryRunner.dropColumn(this.tableName, 'payroll_form');
    await queryRunner.dropColumn(this.tableName, 'equipment_experience');
    await queryRunner.dropColumn(this.tableName, 'medical_card_expiry');
    await queryRunner.dropColumn(this.tableName, 'medical_card');
    await queryRunner.dropColumn(this.tableName, 'drug_concent_doc');
    await queryRunner.dropColumn(this.tableName, 'drug_concent_check');
    await queryRunner.dropColumn(this.tableName, 'mvr_doc');
    await queryRunner.dropColumn(this.tableName, 'mvr_check');
  }
}
