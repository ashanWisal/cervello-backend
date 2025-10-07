import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';
import { DocumentTypeEnum } from '@app/shared/enums/document-type.enum';
import path from 'path';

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
        [DocumentTypeEnum.PROOF_OF_VEHICLE_INSURANCE]: ['insurance', 'proof'],
        [DocumentTypeEnum.W9_FORM]: ['w9', 'w-9'],
        [DocumentTypeEnum.OPERATING_AUTHORITY_DOCS]: ['operating', 'authority'],
        [DocumentTypeEnum.VEHICLE_REGISTRATION]: ['registration', 'vehicle'],
        [DocumentTypeEnum.MAINTENANCE_LOGS]: ['maintenance', 'logs'],
        [DocumentTypeEnum.IFTA_REGISTRATION]: ['ifta'],
        // License files
        [DocumentTypeEnum.LICENSE_FRONT_IMAGE]: ['license', 'front'],
        [DocumentTypeEnum.LICENSE_BACK_IMAGE]: ['license', 'back'],
        [DocumentTypeEnum.CDL_LICENSE_FRONT_IMAGE]: ['cdl', 'license', 'front'],
        [DocumentTypeEnum.CDL_LICENSE_BACK_IMAGE]: ['cdl', 'license', 'back'],
        [DocumentTypeEnum.DOT_MEDICAL_CARD]: ['medical', 'dot'],
      },
      [DriverTypeEnum.W2]: {
        [DocumentTypeEnum.W4_FORM]: ['w4', 'w-4'],
        [DocumentTypeEnum.DOT_MEDICAL_CARD]: ['medical', 'dot'],
        [DocumentTypeEnum.I9_EMPLOYMENT_ELIGIBILITY]: ['i9', 'employment'],
        // License files
        [DocumentTypeEnum.LICENSE_FRONT_IMAGE]: ['license', 'front'],
        [DocumentTypeEnum.LICENSE_BACK_IMAGE]: ['license', 'back'],
        [DocumentTypeEnum.CDL_LICENSE_FRONT_IMAGE]: ['cdl', 'license', 'front'],
        [DocumentTypeEnum.CDL_LICENSE_BACK_IMAGE]: ['cdl', 'license', 'back'],
      },
      [DriverTypeEnum.LEASE_OWN]: {
        [DocumentTypeEnum.TRUCK_REGISTRATION]: ['registration', 'truck'],
        [DocumentTypeEnum.LEASE_AGREEMENT]: ['lease', 'agreement'],
        [DocumentTypeEnum.LEASE_PROOF_OF_VEHICLE_INSURANCE]: [
          'insurance',
          'proof',
        ],
        [DocumentTypeEnum.LEASE_MAINTENANCE_LOGS]: ['maintenance', 'logs'],
        [DocumentTypeEnum.LEASE_W9_FORM]: ['w9', 'w-9'],
        [DocumentTypeEnum.LEASE_IFTA_REGISTRATION]: ['ifta'],
        // License files
        [DocumentTypeEnum.LICENSE_FRONT_IMAGE]: ['license', 'front'],
        [DocumentTypeEnum.LICENSE_BACK_IMAGE]: ['license', 'back'],
        [DocumentTypeEnum.CDL_LICENSE_FRONT_IMAGE]: ['cdl', 'license', 'front'],
        [DocumentTypeEnum.CDL_LICENSE_BACK_IMAGE]: ['cdl', 'license', 'back'],
        [DocumentTypeEnum.DOT_MEDICAL_CARD]: ['medical', 'dot'],
      },
    };

    // Process each file
    for (const file of files) {
      const fileName = file.originalname.toLowerCase();
      const fileExtension = path.extname(file.originalname).toLowerCase(); // Add this line
      let documentType: DocumentTypeEnum = DocumentTypeEnum.OTHER;

      // Get the mapping for the current driver type
      const typeMapping = documentTypeMap[driverType];

      if (typeMapping) {
        // Find matching document type based on file name patterns
        for (const [docType, patterns] of Object.entries(typeMapping)) {
          if (patterns.some((pattern) => fileName.includes(pattern))) {
            documentType = docType as DocumentTypeEnum;
            break;
          }
        }
      }

      metadata.push({
        type: fileExtension,
        category: documentType,
        name: file.originalname,
        description: `Uploaded for ${driverType} driver`,
      });
    }

    return metadata;
  }
}
