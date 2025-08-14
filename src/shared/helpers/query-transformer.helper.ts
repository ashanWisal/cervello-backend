/**
 * Transforms query parameters to boolean values
 * @param value - The value to transform (string or boolean)
 * @returns boolean value or undefined if not a valid boolean
 */
export const transformBooleanQuery = (
  value: string | boolean | undefined,
): boolean | undefined => {
  if (value === 'true' || value === true) {
    return true;
  }
  if (value === 'false' || value === false) {
    return false;
  }
  return undefined;
};
