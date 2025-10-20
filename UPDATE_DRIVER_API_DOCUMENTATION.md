# Update Driver API Documentation

## Overview

A comprehensive, optimized API endpoint for updating driver data including user information, license details, and driver-specific fields. The API supports partial updates, meaning only the fields you provide will be updated.

## Endpoint

```
PUT /drivers/:id
```

## Request Structure

### URL Parameters

- `id` (number, required): The driver ID

### Request Body (all fields optional)

The request body can contain three main sections:

1. **user**: User-related information
2. **license**: License-related information
3. **driver fields**: Direct driver-specific fields

## DTOs Structure

### UpdateDriverDto (Main DTO)

This is the main DTO that accepts all update fields.

#### User Fields (nested under `user` object)

```typescript
{
  "user": {
    "full_name": "John Doe",
    "phone": "+1234567890",
    "date_of_birth": "1990-01-01",
    "gender": "male",
    "ssn": "123-45-6789",
    "city": "New York",
    "state": "NY",
    "zip_code": "10001",
    "street_address": "123 Main St, Apt 4B",
    "citizenship_country": "United States",
    "residence_country": "United States"
  }
}
```

#### License Fields (nested under `license` object)

```typescript
{
  "license": {
    "license_id": 1, // Optional: Include if updating existing license
    "license_type": "CDL",
    "license_country": "United States",
    "license_state": "CA",
    "license_number": "DL123456789",
    "cdl_class_type": "Class A",
    "cdl_experience": "5 years",
    "license_expiry_date": "2025-12-31",
    "license_front_image": "uploads/licenses/front_12345.jpg",
    "license_back_image": "uploads/licenses/back_12345.jpg",
    "endorsements": ["H", "N", "T"],
    "cdl_front_image": "uploads/cdl/front_12345.jpg",
    "cdl_back_image": "uploads/cdl/back_12345.jpg"
  }
}
```

#### Driver Fields (root level)

```typescript
{
  // Driver type and status
  "driver_type": "OWNER_OPERATOR" | "W2" | "LEASE_OWN",
  "availability_status": "AVAILABLE" | "UNAVAILABLE" | "ON_TRIP",
  "entity_type": "INDIVIDUAL" | "LLC" | "CORPORATION",

  // Business identifiers
  "dot_number": "DOT123456",
  "mc_number": "MC654321",
  "ddb_number": "DDB123456",
  "mc_authority_number": "MCA987654",
  "scae": "SCAC",
  "fedral_id": "12-3456789",
  "surety_company": "ABC Surety Co.",
  "police_number": "POL123456",

  // Emergency contact
  "emergency_contact_name": "Jane Doe",
  "emergency_contact_number": "+1234567890",
  "emergency_contact_relation": "Spouse",

  // Education and records
  "highest_level_of_education": "High School",
  "type_of_max_motor_vehicle_record": "Clean",
  "no_of_years_max_motor_vehicle_record": 5,

  // New document fields
  "businessRegistrationNumber": "BRN123456789",
  "operatingAuthorityNumber": "OAN987654321",
  "insuranceProof": "uploads/insurance/proof_12345.pdf",
  "vehicleRegistration": "uploads/vehicle/registration_12345.pdf",
  "maintenanceLogs": "uploads/maintenance/logs_12345.pdf",
  "leaseAgreement": "uploads/lease/agreement_12345.pdf",
  "companyName": "ABC Trucking Inc.",
  "employmentEligibilityForm": "uploads/employment/i9_form_12345.pdf",
  "payrollForm": "uploads/payroll/w4_form_12345.pdf",

  // Boolean flags
  "is_partner": false,
  "having_sayrate_business": false,
  "is_released_or_failed_drug_test": false,
  "is_partner_with_cervello": false,
  "is_approved": true,
  "is_company_employee": false,
  "is_active": true,
  "is_able_to_Work_in_USA": true,
  "is_able_to_Work_abroad": false,

  // Endorsement capabilities
  "can_handle_endorsement_hazardous_material": false,
  "can_handle_endorsement_tank_vehicles": false,
  "can_handle_endorsement_passengers_vehicle": false,
  "can_handle_endorsement_school_bus": false,
  "can_handle_endorsement_double_type_trailers": false,
  "can_handle_endorsement_tank_and_hazardous": false,
  "can_handle_endorsement_mammal": false,
  "can_handle_endorsement_automatic": false
}
```

## Usage Examples

### Example 1: Update Only User Information

```typescript
PUT /drivers/123

{
  "user": {
    "full_name": "John Smith",
    "phone": "+1987654321",
    "city": "Los Angeles"
  }
}
```

### Example 2: Update Only License Information

```typescript
PUT /drivers/123

{
  "license": {
    "license_id": 456, // If updating existing license
    "license_expiry_date": "2026-12-31",
    "endorsements": ["H", "N", "T", "X"]
  }
}
```

### Example 3: Update Only Driver Information

```typescript
PUT /drivers/123

{
  "availability_status": "ON_TRIP",
  "dot_number": "DOT999888",
  "is_active": true
}
```

### Example 4: Update Multiple Sections

```typescript
PUT /drivers/123

{
  "user": {
    "full_name": "John Smith",
    "citizenship_country": "Canada",
    "residence_country": "United States"
  },
  "license": {
    "cdl_experience": "10 years",
    "endorsements": ["H", "N", "T"]
  },
  "emergency_contact_name": "Jane Smith",
  "emergency_contact_number": "+1555123456",
  "businessRegistrationNumber": "BRN987654321",
  "companyName": "Smith Trucking LLC"
}
```

### Example 5: Create New License (if driver doesn't have one)

```typescript
PUT /drivers/123

{
  "license": {
    // Don't include license_id to create new license
    "license_type": "CDL",
    "license_country": "United States",
    "license_state": "TX",
    "license_number": "DL987654321",
    "cdl_class_type": "Class A",
    "license_expiry_date": "2027-06-30"
  }
}
```

## Response Structure

### Success Response (200 OK)

```typescript
{
  "success": true,
  "message": "Driver data updated successfully",
  "data": {
    "id": 123,
    "user_id": 456,
    "driver_type": "OWNER_OPERATOR",
    "availability_status": "AVAILABLE",
    // ... all driver fields
    "user": {
      "id": 456,
      "full_name": "John Smith",
      "email": "john@example.com",
      // ... all user fields
      "licenses": [
        {
          "id": 789,
          "license_number": "DL123456789",
          // ... all license fields
        }
      ],
      "documents": [
        // ... documents if any
      ]
    },
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-15T12:30:00.000Z"
  }
}
```

### Error Responses

#### 400 Bad Request

```typescript
{
  "statusCode": 400,
  "message": "Driver with ID 123 not found",
  "error": "Bad Request"
}
```

#### 500 Internal Server Error

```typescript
{
  "statusCode": 500,
  "message": "Failed to update driver data",
  "error": "Internal Server Error"
}
```

## Features

### ✅ Optimized and Efficient

- **Partial Updates**: Only provided fields are updated, reducing unnecessary database writes
- **Smart License Handling**: Automatically detects if license should be created or updated
- **Single Transaction**: All updates happen efficiently
- **Relation Loading**: Returns complete driver data with user and license relations

### ✅ Clean and Maintainable Code

- **Separation of Concerns**: Separate DTOs for user, license, and driver data
- **Type Safety**: Full TypeScript support with validation decorators
- **Error Handling**: Comprehensive error handling with meaningful messages
- **Documentation**: Swagger/OpenAPI documentation included

### ✅ Data Integrity

- **Validation**: All fields validated using class-validator
- **Relationship Checks**: Ensures license belongs to the driver
- **Existence Checks**: Validates driver exists before updating

## Migration Support

This API supports all new fields added in recent migrations:

### User Table (Migration: 1760971027926-AddColumnsToUserTable)

- `citizenship_country`
- `residence_country`

### Driver Table (Migration: 1760972478226-AddColumnsToDriverTable)

- `emergency_contact_name`

### Driver Table (Migration: 1760988057816-AddColumnsToDriversTable)

- `businessRegistrationNumber`
- `operatingAuthorityNumber`
- `insuranceProof`
- `vehicleRegistration`
- `maintenanceLogs`
- `leaseAgreement`
- `companyName`
- `employmentEligibilityForm`
- `payrollForm`

### License Table (Migration: 1760985930779-AddColumnsToLicensesTable)

- `endorsements`
- `cdl_front_image`
- `cdl_back_image`

## Testing

You can test this API using:

1. **Postman/Insomnia**: Import the Swagger JSON
2. **cURL**:

```bash
curl -X PUT http://localhost:3000/drivers/123 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "user": {
      "full_name": "John Smith"
    },
    "companyName": "Smith Trucking"
  }'
```

3. **Frontend Integration**:

```typescript
const updateDriver = async (driverId: number, data: UpdateDriverDto) => {
  const response = await fetch(`/api/drivers/${driverId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  return response.json();
};
```

## Notes

- All fields in the DTOs are optional - send only what you need to update
- The API maintains symmetry with existing code patterns
- Documents are automatically transformed to S3 URLs if present
- User password is never returned in the response
- The API respects all validation rules and business logic

## Future Improvements

If needed, you can extend this API to:

- Support bulk updates (multiple drivers at once)
- Add file upload capabilities for documents
- Add audit logging for tracking changes
- Add webhook notifications for driver updates
