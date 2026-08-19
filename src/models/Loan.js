import { daysBetween } from '../utils/dateUtils.js';

export class Loan {
  #id;
  #itemId;
  #memberId;
  #issueDate;
  #dueDate;
  #returnDate = null;
  #renewalCount = 0;

  constructor({ id, itemId, memberId, issueDate, dueDate }) {
    this.#id = id;
    this.#itemId = itemId;
    this.#memberId = memberId;
    this.#issueDate = issueDate;
    this.#dueDate = dueDate;
  }

  get id() { return this.#id; }
  get itemId() { return this.#itemId; }
  get memberId() { return this.#memberId; }
  get dueDate() { return this.#dueDate; }
  get returnDate() { return this.#returnDate; }
  get isOpen() { return this.#returnDate === null; }

  daysLate(asOf) {
    const lateBy = daysBetween(this.#dueDate, this.#returnDate ?? asOf);
    return Math.max(0, lateBy);
  }

  close(asOf) { this.#returnDate = asOf; }

  renew(newDueDate) {
    this.#renewalCount += 1;
    this.#dueDate = newDueDate;
    return this.#renewalCount;
  }

  get renewalCount() { return this.#renewalCount; }
}
