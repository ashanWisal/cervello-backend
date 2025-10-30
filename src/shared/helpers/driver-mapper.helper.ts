// import { CreateDriverDto } from '../dtos/create.driver.dto';
// import { DriverAvailabiityEnum } from '../Enums/driver-availability';

import { CreateDriverDto } from '@app/modules/driver/dtos/create.driver.dto';
import { DriverAvailabiityEnum } from '@app/modules/driver/Enums/driver-availability';

export class DriverMapperHelper {
  /**
   * Maps CreateDriverDto data to Driver entity structure
   * @param driverData - The data from the DTO
   * @returns Mapped data ready for Driver entity creation
   */
  static mapToDriverEntity(driverData: any) {
    return {
      driver_type: driverData.driver_type,
      highest_level_of_education: driverData.highest_level_of_education,
      type_of_max_motor_vehicle_record:
        driverData.type_of_max_motor_vehicle_record,
      no_of_years_max_motor_vehicle_record:
        driverData.no_of_years_max_motor_vehicle_record
          ? parseInt(driverData.no_of_years_max_motor_vehicle_record, 10)
          : null,
      language_proficiency: driverData.language_proficiency || null,

      // Boolean fields with defaults
      is_released_or_failed_drug_test:
        driverData.is_released_or_failed_drug_test || false,
      is_able_to_Work_in_USA: driverData.is_able_to_Work_in_USA || false,
      is_able_to_Work_abroad: driverData.is_able_to_Work_abroad || false,
      is_company_employee: driverData.is_company_employee || false,

      // Questionnaire fields
      q1_urinalysis: driverData.q1_urinalysis || false,
      q2_medical_conditions: driverData.q2_medical_conditions || false,
      q3_clean_driving_record: driverData.q3_clean_driving_record || false,
      q4_able_to_lift: driverData.q4_able_to_lift || false,
      q5_able_to_sit: driverData.q5_able_to_sit || false,
      q6_english_proficiency: driverData.q6_english_proficiency || false,
      q7_night_shifts: driverData.q7_night_shifts || false,
      q8_hazardous_materials: driverData.q8_hazardous_materials || false,
      q9_refrigerated_transport: driverData.q9_refrigerated_transport || false,

      // Endorsement capabilities
      can_handle_endorsement_hazardous_material:
        driverData.can_handle_endorsement_hazardous_material || false,
      can_handle_endorsement_tank_vehicles:
        driverData.can_handle_endorsement_tank_vehicles || false,
      can_handle_endorsement_passengers_vehicle:
        driverData.can_handle_endorsement_passengers_vehicle || false, // Map from frontend field name
      can_handle_endorsement_school_bus:
        driverData.can_handle_endorsement_school_bus || false,
      can_handle_endorsement_double_type_trailers:
        driverData.can_handle_endorsement_double_type_trailers || false,
      can_handle_endorsement_tank_and_hazardous:
        driverData.can_handle_endorsement_tank_and_hazardous || false,
      can_handle_endorsement_mammal:
        driverData.can_handle_endorsement_mammal || false, // Use the correct field name
      can_handle_endorsement_automatic:
        driverData.can_handle_endorsement_automatic || false,

      // Driver-specific fields
      dot_number: driverData.dot_number,
      mc_number: driverData.mc_number,
      entity_type: driverData.entity_type,
      ddb_number: driverData.ddb_number,
      mc_authority_number: driverData.mc_authority_number,
      scae: driverData.scac, // Map frontend scac to database scae (typo in DB)
      fedral_id: driverData.federal_id, // Map frontend federal_id to database fedral_id (typo in DB)
      surety_company: driverData.surety_company,
      police_number: driverData.police_number,
      emergency_contact_number: driverData.emergency_contact_number,
      emergency_contact_relation: driverData.emergency_contact_relation,

      // Default values for required fields
      availability_status: DriverAvailabiityEnum.AVAILABLE,
      is_partner: false,
      having_sayrate_business: false,
      is_partner_with_cervello: false,
      is_approved: false,
      is_active: true,
    };
  }

  /**
   * Filters out file fields and other non-entity fields from the DTO
   * @param data - The complete DTO data
   * @returns Clean data without file fields
   */
  static filterFileFields(data: CreateDriverDto) {
    // Define the fields to exclude
    const fieldsToExclude = [
      'user',
      'documentsMeta',
      'proof_of_vehicle_insurance',
      'maintenance_logs',
      'ifta_registration',
      'w9_form',
      'operating_authority_docs',
      'vehicle_registration',
      'other_document',
      'w4_form',
      'dot_medical_card',
      'i9_employment_eligibility',
      'truck_registration',
      'lease_agreement',
      'lease_proof_of_vehicle_insurance',
      'lease_maintenance_logs',
      'lease_w9_form',
      'lease_ifta_registration',
      'lease_other_document',
    ];

    // Create a new object without the excluded fields
    const driverData = { ...data };
    fieldsToExclude.forEach((field) => {
      delete driverData[field as keyof typeof driverData];
    });

    return driverData;
  }
}
