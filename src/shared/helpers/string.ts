/**
 * It takes a string, splits it into an array of characters, maps over the array, and returns a new
 * string with the characters joined together
 * @param {string} string - string
 * @returns A string
 */
function toKebabCase(string: string): string {
  if (!Boolean(string)) return;

  return string
    .split('')
    .map((letter) => {
      if (/[A-Z]/.test(letter)) {
        return `${letter.toLowerCase()}`;
      }
      return letter;
    })
    .join('')
    .trim()
    .replace(/_/g, '-')
    .replace(/\s+/g, '-');
}

/**
 * It takes a string, converts it to kebab case, splits it into an array of words, capitalizes the
 * first letter of each word, and then joins the array back into a string
 * @param {string} string - The string to be converted.
 * @returns A string with the first letter of each word capitalized.
 */
function toTitle(string: string): string {
  if (!Boolean(string)) return;

  return toKebabCase(string)
    .split('-')
    .map((word) => word.slice(0, 1).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * It takes a string, converts it to kebab case, replaces the dashes with spaces, and then capitalizes
 * the first letter
 * @param {string} string - The string to be converted.
 * @returns The first letter of the string is being capitalized and the rest of the string is being
 * returned.
 */
function toSentence(string: string): string {
  if (!Boolean(string)) return;

  const interim = toKebabCase(string).replace(/-/g, ' ');
  return interim.slice(0, 1).toUpperCase() + interim.slice(1);
}

/**
 * It takes a string, converts it to kebab case, splits it into an array of words, maps over the array,
 * and returns a new array of words where the first word is lowercase and the rest of the words are
 * capitalized
 * @param {string} string - string
 * @returns A function that takes a string and returns a camel case version of it.
 */
function toCamelCase(string: string): string {
  if (!Boolean(string)) return;

  return toKebabCase(string)
    .split('-')
    .map((word, index) => {
      if (index === 0) return word;
      return word.slice(0, 1).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join('');
}

/* Exporting the functions to be used in other files. */
export { toKebabCase, toTitle, toSentence, toCamelCase };
