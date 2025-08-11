// import { DriverTypeEnum } from '../Enums/driver-type.enum';

import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';

export class DocumentMetadataHelper {
  /**
   * Creates document metadata based on driver type and file names
   * @param driverType - The type of driver
   * @param files - Array of uploaded files
   * @returns Array of document metadata objects
   */
  static createDocumentMetadata(
    driverType: DriverTypeEnum,
    files: Express.Multer.File[],
  ) {
    const metadata = [];

    // Document type mapping based on driver type and file name patterns
    const documentTypeMap = {
      [DriverTypeEnum.OWNER_OPERATOR]: {
        proof_of_vehicle_insurance: ['insurance', 'proof'],
        w9_form: ['w9', 'w-9'],
        operating_authority_docs: ['operating', 'authority'],
        vehicle_registration: ['registration', 'vehicle'],
        maintenance_logs: ['maintenance', 'logs'],
        ifta_registration: ['ifta'],
        // License files
        license_front_image: ['license', 'front'],
        license_back_image: ['license', 'back'],
        cdl_license_front_image: ['cdl', 'license', 'front'],
        cdl_license_back_image: ['cdl', 'license', 'back'],
        dot_medical_card: ['medical', 'dot'],
      },
      [DriverTypeEnum.W2]: {
        w4_form: ['w4', 'w-4'],
        dot_medical_card: ['medical', 'dot'],
        i9_employment_eligibility: ['i9', 'employment'],
        // License files
        license_front_image: ['license', 'front'],
        license_back_image: ['license', 'back'],
        cdl_license_front_image: ['cdl', 'license', 'front'],
        cdl_license_back_image: ['cdl', 'license', 'back'],
      },
      [DriverTypeEnum.LEASE_OWN]: {
        truck_registration: ['registration', 'truck'],
        lease_agreement: ['lease', 'agreement'],
        lease_proof_of_vehicle_insurance: ['insurance', 'proof'],
        lease_maintenance_logs: ['maintenance', 'logs'],
        lease_w9_form: ['w9', 'w-9'],
        lease_ifta_registration: ['ifta'],
        // License files
        license_front_image: ['license', 'front'],
        license_back_image: ['license', 'back'],
        cdl_license_front_image: ['cdl', 'license', 'front'],
        cdl_license_back_image: ['cdl', 'license', 'back'],
        dot_medical_card: ['medical', 'dot'],
      },
    };

    // Process each file
    for (const file of files) {
      const fileName = file.originalname.toLowerCase();
      let documentType = 'other'; // Default type

      // Get the mapping for the current driver type
      const typeMapping = documentTypeMap[driverType];

      if (typeMapping) {
        // Find matching document type based on file name patterns
        for (const [docType, patterns] of Object.entries(typeMapping)) {
          if (patterns.some((pattern) => fileName.includes(pattern))) {
            documentType = docType;
            break;
          }
        }
      }

      metadata.push({
        type: documentType,
        name: file.originalname,
        description: `Uploaded for ${driverType} driver`,
      });
    }

    return metadata;
  }
}
