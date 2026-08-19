import { FineStrategy } from '../../../interfaces/FineStrategy.js';

export class FlatRateFineStrategy extends FineStrategy {
  #dailyRate;

  constructor(dailyRate = 10) {
    super();
    this.#dailyRate = dailyRate;
  }

  calculateFine(daysLate, replacementCost) {
    if (daysLate <= 0) return 0;
    return Math.min(daysLate * this.#dailyRate, replacementCost);
  }
}
