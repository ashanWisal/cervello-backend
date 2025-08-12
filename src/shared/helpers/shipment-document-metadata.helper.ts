import { DocumentTypeEnum } from '@app/shared/enums/document-type.enum';

export class ShipmentDocumentMetadataHelper {
  /**
   * Creates document metadata for shipment documents based on file names
   * @param files - Array of uploaded files
   * @returns Array of document metadata objects
   */
  static createShipmentDocumentMetadata(files: Express.Multer.File[]) {
    const metadata = [];

    // Document type mapping based on file name patterns for shipment documents
    const documentTypeMap = {
      [DocumentTypeEnum.BILL_OF_LADING]: ['bill', 'lading', 'bol'],
      [DocumentTypeEnum.COMMERCIAL_INVOICE]: ['commercial', 'invoice', 'ci'],
      [DocumentTypeEnum.MSDS]: ['msds', 'material', 'safety'],
      [DocumentTypeEnum.PACKAGING_LIST]: ['packaging', 'list', 'packing'],
      [DocumentTypeEnum.CERTIFICATE_OF_ORIGIN]: [
        'certificate',
        'origin',
        'coo',
      ],
      [DocumentTypeEnum.CUSTOMS_DECLARATION]: ['customs', 'declaration', 'cd'],
      [DocumentTypeEnum.INSURANCE_CERTIFICATE]: [
        'insurance',
        'certificate',
        'ic',
      ],
      [DocumentTypeEnum.EXPORT_LICENSE]: ['export', 'license', 'el'],
    };

    // Process each file
    for (const file of files) {
      const fileName = file.originalname.toLowerCase();
      let documentType: DocumentTypeEnum = DocumentTypeEnum.OTHER; // Default type

      // Find matching document type based on file name patterns
      for (const [docType, patterns] of Object.entries(documentTypeMap)) {
        if (patterns.some((pattern) => fileName.includes(pattern))) {
          documentType = docType as DocumentTypeEnum;
          break;
        }
      }

      metadata.push({
        type: documentType,
        name: file.originalname,
        description: `Shipment document: ${file.originalname}`,
      });
    }

    return metadata;
  }
}
