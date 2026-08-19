import { Observer } from '../interfaces/Observer.js';

/** Tracks borrow counts per item — a second, independent subscriber to the same event. */
export class StatsObserver extends Observer {
  #borrowCounts = new Map();

  update(eventType, { itemId }) {
    this.#borrowCounts.set(itemId, (this.#borrowCounts.get(itemId) ?? 0) + 1);
  }

  mostBorrowed(limit = 5) {
    return [...this.#borrowCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([itemId, count]) => ({ itemId, count }));
  }
}
