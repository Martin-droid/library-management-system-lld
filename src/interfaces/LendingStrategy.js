/**
 * @interface LendingStrategy
 * The Strategy pattern's contract: given a member, how long can they borrow
 * for, how many items at once, and how many times may a loan be renewed.
 * `LibraryService` depends on this shape, never on a concrete membership tier.
 */
export class LendingStrategy {
  constructor() {
    if (new.target === LendingStrategy) {
      throw new TypeError('LendingStrategy is an interface and cannot be instantiated directly');
    }
  }

  getLoanPeriodDays() { throw new Error('getLoanPeriodDays() must be implemented'); }
  getLoanLimit() { throw new Error('getLoanLimit() must be implemented'); }
  getMaxRenewals() { throw new Error('getMaxRenewals() must be implemented'); }
}
