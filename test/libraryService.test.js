import { test } from 'node:test';
import assert from 'node:assert/strict';

import { LibraryService } from '../src/services/LibraryService.js';
import { LibraryItemFactory } from '../src/patterns/factory/LibraryItemFactory.js';
import { LendingStrategyRegistry } from '../src/patterns/strategy/lending/LendingStrategyRegistry.js';
import { InMemoryRepository } from '../src/repositories/InMemoryRepository.js';
import { LibraryEvents } from '../src/patterns/observer/EventBus.js';
import { LibraryItem } from '../src/models/items/LibraryItem.js';

/**
 * These fakes exist only for this test file. Because `LibraryService`
 * receives every collaborator through its constructor, none of them need to
 * be a real database, a real fine formula, or a real EventBus — proving the
 * "better testability" the checkpoint brief asks dependency injection for.
 */
class FakeItem extends LibraryItem {
  describe() { return this.title; }
}

class FixedFineStrategy {
  constructor(amount) { this.amount = amount; }
  calculateFine(daysLate) { return daysLate > 0 ? this.amount : 0; }
}

class SpyEventBus {
  published = [];
  subscribe() { return () => {}; }
  publish(eventType, payload) { this.published.push({ eventType, payload }); }
}

function buildTestLibrary({ fineStrategy = new FixedFineStrategy(0) } = {}) {
  const itemFactory = new LibraryItemFactory().register('FAKE', FakeItem);
  const lendingStrategyRegistry = new LendingStrategyRegistry()
    .register('BASIC', { getLoanPeriodDays: () => 7, getLoanLimit: () => 1, getMaxRenewals: () => 0 });
  const eventBus = new SpyEventBus();

  const library = new LibraryService({
    itemRepository: new InMemoryRepository(),
    memberRepository: new InMemoryRepository(),
    loanRepository: new InMemoryRepository(),
    itemFactory,
    lendingStrategyRegistry,
    fineStrategy,
    eventBus,
  });

  return { library, eventBus };
}

test('issueItem succeeds and publishes ITEM_ISSUED via the injected event bus', () => {
  const { library, eventBus } = buildTestLibrary();
  library.addItem('FAKE', { id: 'IT-1', title: 'Test Item', replacementCost: 100 });
  library.registerMember({ id: 'M-1', name: 'Test Member', email: 't@example.com', membershipType: 'BASIC' });

  const result = library.issueItem('M-1', 'IT-1', { asOf: new Date(2026, 0, 1) });

  assert.equal(result.ok, true);
  assert.equal(eventBus.published.at(-1).eventType, LibraryEvents.ITEM_ISSUED);
  assert.equal(eventBus.published.at(-1).payload.itemId, 'IT-1');
});

test('issueItem is rejected once the strategy-defined loan limit is reached', () => {
  const { library } = buildTestLibrary();
  library.addItem('FAKE', { id: 'IT-1', title: 'A', replacementCost: 100 });
  library.addItem('FAKE', { id: 'IT-2', title: 'B', replacementCost: 100 });
  library.registerMember({ id: 'M-1', name: 'Test Member', email: 't@example.com', membershipType: 'BASIC' });

  library.issueItem('M-1', 'IT-1', { asOf: new Date(2026, 0, 1) });
  const second = library.issueItem('M-1', 'IT-2', { asOf: new Date(2026, 0, 1) });

  assert.equal(second.ok, false);
  assert.match(second.reason, /Loan limit reached/);
});

test('returnItem delegates the fine amount entirely to the injected FineStrategy', () => {
  const { library, eventBus } = buildTestLibrary({ fineStrategy: new FixedFineStrategy(999) });
  library.addItem('FAKE', { id: 'IT-1', title: 'A', replacementCost: 100000 });
  library.registerMember({ id: 'M-1', name: 'Test Member', email: 't@example.com', membershipType: 'BASIC' });
  library.issueItem('M-1', 'IT-1', { asOf: new Date(2026, 0, 1) });

  const result = library.returnItem('IT-1', { asOf: new Date(2026, 0, 20) });

  assert.equal(result.fine, 999);
  assert.ok(eventBus.published.some((e) => e.eventType === LibraryEvents.FINE_ASSESSED && e.payload.fine === 999));
});

test('LibraryItemFactory throws for an unregistered type and builds registered ones', () => {
  const factory = new LibraryItemFactory().register('FAKE', FakeItem);
  const item = factory.create('fake', { id: 'IT-9', title: 'Case-insensitive', replacementCost: 1 });
  assert.equal(item.title, 'Case-insensitive');
  assert.throws(() => factory.create('UNKNOWN', {}), /Unknown library item type/);
});

test('LibraryItem rejects an illegal state transition', () => {
  const item = new FakeItem({ id: 'IT-1', title: 'A', replacementCost: 1 });
  item.issue();
  assert.throws(() => item.issue(), /Illegal transition/);
});
