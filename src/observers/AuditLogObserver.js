import { Observer } from '../interfaces/Observer.js';

export class AuditLogObserver extends Observer {
  #entries = [];

  update(eventType, payload) {
    this.#entries.push({ eventType, ...payload });
  }

  get entries() { return [...this.#entries]; }
}
