/**
 * @interface Repository
 * JS has no `interface` keyword, so the contract is enforced two ways:
 *  - the constructor rejects direct instantiation (`new.target` guard)
 *  - each method throws unless a subclass overrides it
 * A caller holding a `Repository` never needs to know which storage backs it.
 */
export class Repository {
  constructor() {
    if (new.target === Repository) {
      throw new TypeError('Repository is an interface and cannot be instantiated directly');
    }
  }

  add(_entity) { throw new Error('Repository.add() must be implemented'); }
  findById(_id) { throw new Error('Repository.findById() must be implemented'); }
  findAll() { throw new Error('Repository.findAll() must be implemented'); }
  findWhere(_predicate) { throw new Error('Repository.findWhere() must be implemented'); }
  remove(_id) { throw new Error('Repository.remove() must be implemented'); }
}
