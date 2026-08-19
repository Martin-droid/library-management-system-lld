/**
 * @interface FineStrategy
 * The money side of the Strategy pattern — decoupled from LendingStrategy so
 * the two can vary independently (e.g. a promo that waives fines but keeps
 * normal loan limits).
 */
export class FineStrategy {
  constructor() {
    if (new.target === FineStrategy) {
      throw new TypeError('FineStrategy is an interface and cannot be instantiated directly');
    }
  }

  /** @returns {number} amount owed, never more than `replacementCost` */
  calculateFine(_daysLate, _replacementCost) {
    throw new Error('calculateFine() must be implemented');
  }
}
