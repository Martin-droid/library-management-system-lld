/**
 * The Subject in the Observer pattern. `LibraryService` publishes domain
 * events here and knows nothing about who's listening — notifications,
 * audit logging and stats all subscribe independently and can be added or
 * removed without touching `LibraryService`.
 */
export class EventBus {
  #observers = new Map();

  subscribe(eventType, observer) {
    if (!this.#observers.has(eventType)) this.#observers.set(eventType, new Set());
    this.#observers.get(eventType).add(observer);
    return () => this.#observers.get(eventType).delete(observer);
  }

  publish(eventType, payload) {
    const listeners = this.#observers.get(eventType);
    if (!listeners) return;
    for (const observer of listeners) observer.update(eventType, payload);
  }
}

export const LibraryEvents = Object.freeze({
  ITEM_ISSUED: 'ITEM_ISSUED',
  ITEM_RETURNED: 'ITEM_RETURNED',
  FINE_ASSESSED: 'FINE_ASSESSED',
});
