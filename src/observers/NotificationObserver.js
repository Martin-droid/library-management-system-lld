import { Observer } from '../interfaces/Observer.js';

/**
 * Stands in for an email/SMS gateway: queues messages instead of sending
 * them, so the demo and tests can inspect what would have gone out.
 */
export class NotificationObserver extends Observer {
  #outbox = [];

  update(eventType, payload) {
    this.#outbox.push({ eventType, ...payload });
  }

  get outbox() { return [...this.#outbox]; }
}
