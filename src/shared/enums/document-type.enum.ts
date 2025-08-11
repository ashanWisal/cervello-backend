export enum DocumentTypeEnum {
  // Insurance and registration documents
  PROOF_OF_VEHICLE_INSURANCE = 'proof_of_vehicle_insurance',
  W9_FORM = 'w9_form',
  OPERATING_AUTHORITY_DOCS = 'operating_authority_docs',
  VEHICLE_REGISTRATION = 'vehicle_registration',
  MAINTENANCE_LOGS = 'maintenance_logs',
  IFTA_REGISTRATION = 'ifta_registration',

  // License documents
  LICENSE_FRONT_IMAGE = 'license_front_image',
  LICENSE_BACK_IMAGE = 'license_back_image',
  CDL_LICENSE_FRONT_IMAGE = 'cdl_license_front_image',
  CDL_LICENSE_BACK_IMAGE = 'cdl_license_back_image',

  // Medical and employment documents
  DOT_MEDICAL_CARD = 'dot_medical_card',
  W4_FORM = 'w4_form',
  I9_EMPLOYMENT_ELIGIBILITY = 'i9_employment_eligibility',

  // Lease-specific documents
  TRUCK_REGISTRATION = 'truck_registration',
  LEASE_AGREEMENT = 'lease_agreement',
  LEASE_PROOF_OF_VEHICLE_INSURANCE = 'lease_proof_of_vehicle_insurance',
  LEASE_MAINTENANCE_LOGS = 'lease_maintenance_logs',
  LEASE_W9_FORM = 'lease_w9_form',
  LEASE_IFTA_REGISTRATION = 'lease_ifta_registration',

  // Other documents
  OTHER = 'other',
}
