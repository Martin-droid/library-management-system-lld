/**
 * Registry-based Factory: `LibraryService` asks for a `type` string and
 * never imports `Book`/`DVD`/`Magazine` directly. Adding a new item type
 * (e.g. `AUDIOBOOK`) is one `register()` call — no existing code changes,
 * satisfying the open/closed principle.
 */
export class LibraryItemFactory {
  #registry = new Map();

  register(type, ItemClass) {
    this.#registry.set(type.toUpperCase(), ItemClass);
    return this;
  }

  create(type, data) {
    const ItemClass = this.#registry.get(type.toUpperCase());
    if (!ItemClass) {
      throw new Error(`Unknown library item type "${type}". Registered types: ${[...this.#registry.keys()].join(', ')}`);
    }
    return new ItemClass(data);
  }

  supports(type) { return this.#registry.has(type.toUpperCase()); }
}
