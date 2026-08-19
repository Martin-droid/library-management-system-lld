import { LibraryItem } from './LibraryItem.js';
import { requireNonEmptyString } from '../../utils/validators.js';

export class Magazine extends LibraryItem {
  #issueNumber;

  constructor({ id, title, replacementCost, issueNumber }) {
    super({ id, title, replacementCost });
    this.#issueNumber = requireNonEmptyString(String(issueNumber), 'issueNumber');
  }

  get issueNumber() { return this.#issueNumber; }

  describe() {
    return `"${this.title}" — issue #${this.#issueNumber} — ${this.status}`;
  }
}
