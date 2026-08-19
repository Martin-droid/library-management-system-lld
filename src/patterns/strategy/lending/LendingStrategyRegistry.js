/**
 * Maps a membership type to the LendingStrategy that governs it. Kept
 * separate from `Member` and `LibraryService` so registering a new
 * membership tier is one call here, not a change to either.
 */
export class LendingStrategyRegistry {
  #strategies = new Map();

  register(membershipType, strategy) {
    this.#strategies.set(membershipType.toUpperCase(), strategy);
    return this;
  }

  resolve(membershipType) {
    const strategy = this.#strategies.get(membershipType.toUpperCase());
    if (!strategy) {
      throw new Error(`No lending strategy registered for membership type "${membershipType}"`);
    }
    return strategy;
  }
}
