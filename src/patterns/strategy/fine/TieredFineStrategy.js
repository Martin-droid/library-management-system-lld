import { FineStrategy } from '../../../interfaces/FineStrategy.js';

/**
 * Steeper rate after a grace window — shows the Strategy pattern paying off:
 * swapping this in for `FlatRateFineStrategy` changes nothing at the call
 * site in `LibraryService`.
 */
export class TieredFineStrategy extends FineStrategy {
  #gracePeriodDays;
  #earlyRate;
  #lateRate;

  constructor({ gracePeriodDays = 7, earlyRate = 10, lateRate = 20 } = {}) {
    super();
    this.#gracePeriodDays = gracePeriodDays;
    this.#earlyRate = earlyRate;
    this.#lateRate = lateRate;
  }

  calculateFine(daysLate, replacementCost) {
    if (daysLate <= 0) return 0;
    const earlyDays = Math.min(daysLate, this.#gracePeriodDays);
    const lateDays = Math.max(0, daysLate - this.#gracePeriodDays);
    const total = earlyDays * this.#earlyRate + lateDays * this.#lateRate;
    return Math.min(total, replacementCost);
  }
}
