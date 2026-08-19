import { LendingStrategy } from '../../../interfaces/LendingStrategy.js';

export class StandardLendingStrategy extends LendingStrategy {
  getLoanPeriodDays() { return 14; }
  getLoanLimit() { return 3; }
  getMaxRenewals() { return 2; }
}
