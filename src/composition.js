/**
 * Composition root — the one place that knows every concrete class. Every
 * other module in `src/` depends only on interfaces or receives its
 * collaborators through a constructor. Swapping storage, a lending tier's
 * rules, or the fine formula means editing here, nowhere else.
 */
import { LibraryItemFactory } from './patterns/factory/LibraryItemFactory.js';
import { Book } from './models/items/Book.js';
import { DVD } from './models/items/DVD.js';
import { Magazine } from './models/items/Magazine.js';

import { LendingStrategyRegistry } from './patterns/strategy/lending/LendingStrategyRegistry.js';
import { StandardLendingStrategy } from './patterns/strategy/lending/StandardLendingStrategy.js';
import { PremiumLendingStrategy } from './patterns/strategy/lending/PremiumLendingStrategy.js';
import { StaffLendingStrategy } from './patterns/strategy/lending/StaffLendingStrategy.js';
import { FlatRateFineStrategy } from './patterns/strategy/fine/FlatRateFineStrategy.js';

import { EventBus, LibraryEvents } from './patterns/observer/EventBus.js';
import { NotificationObserver } from './observers/NotificationObserver.js';
import { AuditLogObserver } from './observers/AuditLogObserver.js';
import { StatsObserver } from './observers/StatsObserver.js';

import { InMemoryRepository } from './repositories/InMemoryRepository.js';
import { LibraryService } from './services/LibraryService.js';

export function buildLibrary({ fineStrategy = new FlatRateFineStrategy(10) } = {}) {
  const itemFactory = new LibraryItemFactory()
    .register('BOOK', Book)
    .register('DVD', DVD)
    .register('MAGAZINE', Magazine);

  const lendingStrategyRegistry = new LendingStrategyRegistry()
    .register('STANDARD', new StandardLendingStrategy())
    .register('PREMIUM', new PremiumLendingStrategy())
    .register('STAFF', new StaffLendingStrategy());

  const eventBus = new EventBus();
  const notifications = new NotificationObserver();
  const auditLog = new AuditLogObserver();
  const stats = new StatsObserver();

  eventBus.subscribe(LibraryEvents.FINE_ASSESSED, notifications);
  eventBus.subscribe(LibraryEvents.ITEM_ISSUED, auditLog);
  eventBus.subscribe(LibraryEvents.ITEM_RETURNED, auditLog);
  eventBus.subscribe(LibraryEvents.FINE_ASSESSED, auditLog);
  eventBus.subscribe(LibraryEvents.ITEM_ISSUED, stats);

  const library = new LibraryService({
    itemRepository: new InMemoryRepository(),
    memberRepository: new InMemoryRepository(),
    loanRepository: new InMemoryRepository(),
    itemFactory,
    lendingStrategyRegistry,
    fineStrategy,
    eventBus,
  });

  return { library, notifications, auditLog, stats, eventBus };
}
