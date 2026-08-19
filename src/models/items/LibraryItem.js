import { requireNonEmptyString } from '../../utils/validators.js';

export const ItemStatus = Object.freeze({
  AVAILABLE: 'AVAILABLE',
  ISSUED: 'ISSUED',
  RESERVED: 'RESERVED',
});

const TRANSITIONS = Object.freeze({
  AVAILABLE: [ItemStatus.ISSUED, ItemStatus.RESERVED],
  ISSUED: [ItemStatus.AVAILABLE, ItemStatus.RESERVED],
  RESERVED: [ItemStatus.ISSUED, ItemStatus.AVAILABLE],
});

/**
 * @abstract
 * Common shape and state machine for every catalogue item. Concrete
 * subclasses (Book, DVD, Magazine) only add their own metadata and override
 * `describe()` — the Factory decides which subclass to build.
 */
export class LibraryItem {
  #id;
  #title;
  #replacementCost;
  #status = ItemStatus.AVAILABLE;

  constructor({ id, title, replacementCost }) {
    if (new.target === LibraryItem) {
      throw new TypeError('LibraryItem is abstract and cannot be instantiated directly');
    }
    this.#id = requireNonEmptyString(id, 'id');
    this.#title = requireNonEmptyString(title, 'title');
    this.#replacementCost = replacementCost;
  }

  get id() { return this.#id; }
  get title() { return this.#title; }
  get replacementCost() { return this.#replacementCost; }
  get status() { return this.#status; }

  #transition(to) {
    if (!TRANSITIONS[this.#status].includes(to)) {
      throw new Error(`Illegal transition ${this.#status} → ${to} on item ${this.#id}`);
    }
    this.#status = to;
  }

  issue() { this.#transition(ItemStatus.ISSUED); }
  returnItem() { this.#transition(ItemStatus.AVAILABLE); }
  reserve() { this.#transition(ItemStatus.RESERVED); }

  /** @abstract Subclasses append their own fields to the base description. */
  describe() {
    throw new Error('describe() must be implemented by a subclass');
  }
}
