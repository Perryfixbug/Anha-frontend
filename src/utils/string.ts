export function capitalizeFirstLetter(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function capitalizeWords(value: string): string {
  if (!value) return '';

  return value
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function prettyString(value: string): string {
  if (!value) return '';

  // replace ALL non-alphanumeric characters with space
  const normalized = value
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, ' ') // catch ALL separators
    .replace(/\s+/g, ' '); // remove duplicate spaces

  return capitalizeWords(normalized);
}
