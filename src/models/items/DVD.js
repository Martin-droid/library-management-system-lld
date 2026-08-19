import { LibraryItem } from './LibraryItem.js';
import { requireNonEmptyString, isPositiveNumber, assert } from '../../utils/validators.js';

export class DVD extends LibraryItem {
  #director;
  #durationMinutes;

  constructor({ id, title, replacementCost, director, durationMinutes }) {
    super({ id, title, replacementCost });
    this.#director = requireNonEmptyString(director, 'director');
    assert(isPositiveNumber(durationMinutes), 'durationMinutes must be a positive number');
    this.#durationMinutes = durationMinutes;
  }

  get director() { return this.#director; }
  get durationMinutes() { return this.#durationMinutes; }

  describe() {
    return `"${this.title}" dir. ${this.#director} (${this.#durationMinutes} min) — ${this.status}`;
  }
}
