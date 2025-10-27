import { DocumentTypeEnum } from '@app/shared/enums/document-type.enum';
import * as path from 'path';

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

  // Centralized document type mapping
  private static readonly FIELD_TO_ENUM_MAP: {
    [key: string]: DocumentTypeEnum;
  } = {
    bill_of_lading: DocumentTypeEnum.BILL_OF_LADING,
    commercial_invoice: DocumentTypeEnum.COMMERCIAL_INVOICE,
    msds: DocumentTypeEnum.MSDS,
    packaging_list: DocumentTypeEnum.PACKAGING_LIST,
    certificate_of_origin: DocumentTypeEnum.CERTIFICATE_OF_ORIGIN,
    customs_declaration: DocumentTypeEnum.CUSTOMS_DECLARATION,
    insurance_certificate: DocumentTypeEnum.INSURANCE_CERTIFICATE,
    export_license: DocumentTypeEnum.EXPORT_LICENSE,
    hawb: DocumentTypeEnum.HAWB_BILL,
    mawb: DocumentTypeEnum.MAWB_BILL,
  };

  /**
   * Get document type enum from field name or document type string
   */
  static getDocumentTypeEnum(documentType: string): DocumentTypeEnum {
    return (
      this.FIELD_TO_ENUM_MAP[documentType.toLowerCase()] ||
      DocumentTypeEnum.OTHER
    );
  }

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
   * @param documentFieldNames - Array of field names corresponding to each file
   * @returns Array of document metadata objects
   */
  static createShipmentDocumentMetadata(
    files: Express.Multer.File[],
    documentFieldNames?: string[],
  ) {
    const metadata = [];

    // Process each file
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fieldName = documentFieldNames?.[i];
      const fileExtension = path.extname(file.originalname).toLowerCase();
      let documentType: DocumentTypeEnum = DocumentTypeEnum.OTHER; // Default type

      // If field name is provided, use it directly
      if (fieldName) {
        documentType = this.getDocumentTypeEnum(fieldName);
      } else {
        // Fallback to pattern matching if no field names provided
        const fileName = file.originalname.toLowerCase();
        for (const [docType, patterns] of Object.entries(
          ShipmentDocumentMetadataHelper.DOCUMENT_PATTERNS,
        )) {
          if (patterns.some((pattern) => fileName.includes(pattern))) {
            documentType = docType as DocumentTypeEnum;
            break;
          }
        }
      }

      metadata.push({
        type: fileExtension,
        category: documentType,
        name: fieldName || file.originalname, // Store field name if available, otherwise filename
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
