import { LendingStrategy } from '../../../interfaces/LendingStrategy.js';

export class StaffLendingStrategy extends LendingStrategy {
  getLoanPeriodDays() { return 30; }
  getLoanLimit() { return 10; }
  getMaxRenewals() { return 3; }
}
