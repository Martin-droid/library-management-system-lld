/**
 * Reusable factory function — closes over a counter so each call site gets
 * its own independent, monotonically increasing sequence.
 */
export function createIdGenerator(prefix, { padLength = 5 } = {}) {
  let sequence = 0;
  return function nextId() {
    sequence += 1;
    return `${prefix}-${String(sequence).padStart(padLength, '0')}`;
  };
}
