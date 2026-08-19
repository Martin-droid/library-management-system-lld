import { LendingStrategy } from '../../../interfaces/LendingStrategy.js';

export class PremiumLendingStrategy extends LendingStrategy {
  getLoanPeriodDays() { return 21; }
  getLoanLimit() { return 6; }
  getMaxRenewals() { return 2; }
}
