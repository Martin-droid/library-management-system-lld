import { LibraryItem } from './LibraryItem.js';
import { requireNonEmptyString } from '../../utils/validators.js';

export class Book extends LibraryItem {
  #author;
  #isbn;

  constructor({ id, title, replacementCost, author, isbn }) {
    super({ id, title, replacementCost });
    this.#author = requireNonEmptyString(author, 'author');
    this.#isbn = requireNonEmptyString(isbn, 'isbn');
  }

  get author() { return this.#author; }
  get isbn() { return this.#isbn; }

  describe() {
    return `"${this.title}" by ${this.#author} (ISBN ${this.#isbn}) — ${this.status}`;
  }
}
