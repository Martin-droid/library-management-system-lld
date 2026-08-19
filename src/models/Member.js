import { requireNonEmptyString } from '../utils/validators.js';

/**
 * Holds a `LendingStrategy` reference rather than a membership-type string —
 * the Strategy object *is* the membership's borrowing behaviour, so no
 * `if (type === 'PREMIUM')` branching ever needs to exist outside it.
 */
export class Member {
  #id;
  #name;
  #email;
  #lendingStrategy;
  #activeLoanCount = 0;
  #outstandingFines = 0;

  constructor({ id, name, email, lendingStrategy }) {
    this.#id = requireNonEmptyString(id, 'id');
    this.#name = requireNonEmptyString(name, 'name');
    this.#email = requireNonEmptyString(email, 'email');
    this.#lendingStrategy = lendingStrategy;
  }

  get id() { return this.#id; }
  get name() { return this.#name; }
  get email() { return this.#email; }
  get activeLoanCount() { return this.#activeLoanCount; }
  get outstandingFines() { return this.#outstandingFines; }
  get lendingStrategy() { return this.#lendingStrategy; }

  canBorrow() {
    if (this.#activeLoanCount >= this.#lendingStrategy.getLoanLimit()) {
      return { allowed: false, reason: `Loan limit reached (${this.#activeLoanCount}/${this.#lendingStrategy.getLoanLimit()})` };
    }
    if (this.#outstandingFines > 0) {
      return { allowed: false, reason: `Outstanding fines: ${this.#outstandingFines}` };
    }
    return { allowed: true, reason: null };
  }

  recordLoan() { this.#activeLoanCount += 1; }
  recordReturn() { this.#activeLoanCount = Math.max(0, this.#activeLoanCount - 1); }
  addFine(amount) { this.#outstandingFines += amount; }
  payFine(amount) { this.#outstandingFines = Math.max(0, this.#outstandingFines - amount); }
}
