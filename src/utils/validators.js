export function assert(condition, message) {
  if (!condition) throw new TypeError(message);
}

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isPositiveNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function requireNonEmptyString(value, fieldName) {
  assert(isNonEmptyString(value), `${fieldName} must be a non-empty string`);
  return value;
}
