import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class UpdateTruckFields1758188565895 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Drop trailer_type column
    await queryRunner.dropColumn('trucks', 'trailer_type');

    // 2. Add weight_capacity column
    await queryRunner.addColumn(
      'trucks',
      new TableColumn({
        name: 'weight_capacity',
        type: 'decimal',
        default: 0,
        isNullable: false,
      }),
    );

    // 3. Update existing truck_type data before changing enum
    await queryRunner.query(`
            UPDATE trucks SET truck_type = 'Flatbed' WHERE truck_type = 'flatbed'
        `);
    await queryRunner.query(`
            UPDATE trucks SET truck_type = 'Straight Box Truck' WHERE truck_type = 'box'
        `);
    await queryRunner.query(`
            UPDATE trucks SET truck_type = 'Reefer' WHERE truck_type = 'refrigerated'
        `);
    await queryRunner.query(`
            UPDATE trucks SET truck_type = 'Truck and Trailer' WHERE truck_type = 'semi'
        `);

    // 4. Update truck_type enum to include all new values
    await queryRunner.query(`
            ALTER TABLE trucks 
            MODIFY COLUMN truck_type ENUM(
                'Auto Carrier',
                'B-Train',
                'Conestoga',
                'Container',
                'Container Insulated',
                'Container Refrigerated',
                'Conveyor',
                'Double Drop',
                'Drop Deck Landoll',
                'Dump Trailer',
                'Flatbed',
                'Flatbed Air-Ride',
                'Flatbed Conestoga',
                'Flatbed Double',
                'Flatbed Hazmat',
                'Flatbed Hotshot',
                'Flatbed Maxi',
                'Flatbed or Step Deck',
                'Flatbed Over Dimension',
                'Flatbed with Chains',
                'Flatbed with Sides',
                'Flatbed with Tarps',
                'Flatbed with Team',
                'Hopper Bottom',
                'Insulated Van',
                'Lowboy',
                'Lowboy Over Dimension',
                'Moving Van',
                'Pneumatic',
                'Power Only',
                'Reefer',
                'Reefer Air-Ride',
                'Reefer Double',
                'Reefer Hazmat',
                'Reefer Intermodal',
                'Reefer Logistics',
                'Reefer with Team',
                'Reefer with Pallet Exchange',
                'Removable Gooseneck',
                'Step Deck',
                'Stepdeck Conestoga',
                'Straight Box Truck',
                'Stretch Trailer',
                'Tanker Aluminum',
                'Tanker Intermodal',
                'Tanker Steel',
                'Truck and Trailer',
                'Van / Dry Van',
                'Van Air Ride',
                'Van Conestoga',
                'Van Double',
                'Van Hazmat',
                'Van Hotshot',
                'Van Insulated',
                'Van Intermodal',
                'Van Lift Gate',
                'Van Open Top',
                'Van Roller Bed',
                'Van Triple',
                'Van Vented',
                'Van with Curtains',
                'Van with Team',
                'Van with Blanket Wrap',
                'Van with Pallet Exchange'
            ) NOT NULL
        `);

    // 5. Update existing transmission data before changing enum
    await queryRunner.query(`
            UPDATE trucks SET transmission = 'Manual' WHERE transmission = 'manual'
        `);
    await queryRunner.query(`
            UPDATE trucks SET transmission = 'Automatic' WHERE transmission = 'automatic'  
        `);

    // 6. Update transmission enum
    await queryRunner.query(`
            ALTER TABLE trucks 
            MODIFY COLUMN transmission ENUM('Manual', 'Automatic') NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 1. Revert transmission enum and data
    await queryRunner.query(`
            UPDATE trucks SET transmission = 'manual' WHERE transmission = 'Manual'
        `);
    await queryRunner.query(`
            UPDATE trucks SET transmission = 'automatic' WHERE transmission = 'Automatic'
        `);
    await queryRunner.query(`
            ALTER TABLE trucks 
            MODIFY COLUMN transmission ENUM('manual', 'automatic') NOT NULL
        `);

    // 2. Revert truck_type data and enum
    await queryRunner.query(`
            UPDATE trucks SET truck_type = 'flatbed' WHERE truck_type = 'Flatbed'
        `);
    await queryRunner.query(`
            UPDATE trucks SET truck_type = 'box' WHERE truck_type = 'Straight Box Truck'
        `);
    await queryRunner.query(`
            UPDATE trucks SET truck_type = 'refrigerated' WHERE truck_type = 'Reefer'
        `);
    await queryRunner.query(`
            UPDATE trucks SET truck_type = 'semi' WHERE truck_type = 'Truck and Trailer'
        `);

    await queryRunner.query(`
            ALTER TABLE trucks 
            MODIFY COLUMN truck_type ENUM('semi', 'box', 'flatbed', 'refrigerated') NOT NULL
        `);

    // 3. Drop weight_capacity column
    await queryRunner.dropColumn('trucks', 'weight_capacity');

    // 4. Add back trailer_type column
    await queryRunner.addColumn(
      'trucks',
      new TableColumn({
        name: 'trailer_type',
        type: 'enum',
        enum: ['dry van', 'tanker', 'lowboy'],
        isNullable: false,
      }),
    );
  }
}
