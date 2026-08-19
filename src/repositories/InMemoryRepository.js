import { Repository } from '../interfaces/Repository.js';

/**
 * One generic implementation reused for items, members and loans — the
 * caller only supplies how to read an entity's id. Swapping this for a
 * database-backed repository later changes nothing at the call sites,
 * since they depend on `Repository`, not on this class.
 */
export class InMemoryRepository extends Repository {
  #store = new Map();
  #getId;

  constructor(getId = (entity) => entity.id) {
    super();
    this.#getId = getId;
  }

  add(entity) {
    const id = this.#getId(entity);
    if (this.#store.has(id)) throw new Error(`Entity with id ${id} already exists`);
    this.#store.set(id, entity);
    return entity;
  }

  findById(id) { return this.#store.get(id) ?? null; }
  findAll() { return [...this.#store.values()]; }
  findWhere(predicate) { return this.findAll().filter(predicate); }
  remove(id) { return this.#store.delete(id); }
}
