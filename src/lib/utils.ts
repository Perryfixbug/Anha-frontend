// Utility functions (cn, toast helpers, etc.)
export function cn(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
