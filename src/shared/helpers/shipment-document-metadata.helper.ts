import { DocumentTypeEnum } from '@app/shared/enums/document-type.enum';

export class ShipmentDocumentMetadataHelper {
  private static readonly DOCUMENT_PATTERNS = {
    [DocumentTypeEnum.BILL_OF_LADING]: ['bill', 'lading', 'bol'],
    [DocumentTypeEnum.COMMERCIAL_INVOICE]: ['commercial', 'invoice', 'ci'],
    [DocumentTypeEnum.MSDS]: ['msds', 'material', 'safety'],
    [DocumentTypeEnum.PACKAGING_LIST]: ['packaging', 'list', 'packing'],
    [DocumentTypeEnum.CERTIFICATE_OF_ORIGIN]: ['certificate', 'origin', 'coo'],
    [DocumentTypeEnum.CUSTOMS_DECLARATION]: ['customs', 'declaration', 'cd'],
    [DocumentTypeEnum.INSURANCE_CERTIFICATE]: [
      'insurance',
      'certificate',
      'ic',
    ],
    [DocumentTypeEnum.EXPORT_LICENSE]: ['export', 'license', 'el'],
  } as const;

  private static readonly DOCUMENT_DESCRIPTIONS = {
    [DocumentTypeEnum.BILL_OF_LADING]: 'Bill of Lading document for shipment',
    [DocumentTypeEnum.COMMERCIAL_INVOICE]: 'Commercial invoice for shipment',
    [DocumentTypeEnum.MSDS]: 'Material Safety Data Sheet',
    [DocumentTypeEnum.PACKAGING_LIST]: 'Packaging list for shipment',
    [DocumentTypeEnum.CERTIFICATE_OF_ORIGIN]: 'Certificate of Origin',
    [DocumentTypeEnum.CUSTOMS_DECLARATION]: 'Customs declaration document',
    [DocumentTypeEnum.INSURANCE_CERTIFICATE]:
      'Insurance certificate for shipment',
    [DocumentTypeEnum.EXPORT_LICENSE]: 'Export license document',
    [DocumentTypeEnum.OTHER]: 'Shipment document',
  } as const;

  /**
   * @param files - Array of uploaded files
   * @returns Array of document metadata objects
   */
  static createShipmentDocumentMetadata(files: Express.Multer.File[]) {
    const metadata = [];

    // Process each file
    for (const file of files) {
      const fileName = file.originalname.toLowerCase();
      let documentType: DocumentTypeEnum = DocumentTypeEnum.OTHER; // Default type

      // Find matching document type based on file name patterns using enum-based mapping
      for (const [docType, patterns] of Object.entries(
        ShipmentDocumentMetadataHelper.DOCUMENT_PATTERNS,
      )) {
        if (patterns.some((pattern) => fileName.includes(pattern))) {
          documentType = docType as DocumentTypeEnum;
          break;
        }
      }

      metadata.push({
        type: documentType,
        name: file.originalname,
        description: ShipmentDocumentMetadataHelper.getDocumentDescription(
          documentType,
          file.originalname,
        ),
      });
    }

    return metadata;
  }

  /**
   * @param documentType - The type of document from DocumentTypeEnum
   * @param fileName - The original file name
   * @returns The description string
   */
  private static getDocumentDescription(
    documentType: DocumentTypeEnum,
    fileName: string,
  ): string {
    const description =
      ShipmentDocumentMetadataHelper.DOCUMENT_DESCRIPTIONS[documentType];
    return (
      description ||
      `${ShipmentDocumentMetadataHelper.DOCUMENT_DESCRIPTIONS[DocumentTypeEnum.OTHER]}: ${fileName}`
    );
  }
}
