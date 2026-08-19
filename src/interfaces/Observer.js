/**
 * @interface Observer
 * Anything that wants to react to library events (notifications, audit
 * logging, stats) implements this one method and subscribes to an EventBus.
 * The publisher never imports a concrete observer — only this shape.
 */
export class Observer {
  constructor() {
    if (new.target === Observer) {
      throw new TypeError('Observer is an interface and cannot be instantiated directly');
    }
  }

  /** @param {string} eventType @param {object} payload */
  update(_eventType, _payload) { throw new Error('update() must be implemented'); }
}
