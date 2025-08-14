/**
 * Filters items based on a boolean property value
 * @param value - The value to check (boolean from database)
 * @param expectedValue - The expected boolean value to match against
 * @returns true if the value matches the expected value, false otherwise
 */
export const filterByBooleanValue = (
  value: boolean | null | undefined,
  expectedValue: boolean | undefined,
): boolean => {
  if (expectedValue === undefined) {
    return true; // No filter applied
  }

  // Since value is already a boolean from the database, just compare directly
  return value === expectedValue;
};
