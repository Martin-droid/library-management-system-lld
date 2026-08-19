# Library Management System — Core Components (Low-Level Design)

A checkpoint project: design the core components of a Library Management System in
JavaScript, focused on modularity and reusability rather than feature completeness.
Every requirement in the brief maps to a specific file below.

## Where each requirement lives

| Requirement | Implementation |
|---|---|
| ES modules | Every file in `src/` — `"type": "module"` in [package.json](package.json), `import`/`export` throughout. |
| **Factory** pattern | [`src/patterns/factory/LibraryItemFactory.js`](src/patterns/factory/LibraryItemFactory.js) — a registry-based factory that builds `Book`/`DVD`/`Magazine` (or any type registered later) from a type string. |
| **Strategy** pattern | [`src/patterns/strategy/`](src/patterns/strategy/) — interchangeable `LendingStrategy` (Standard/Premium/Staff) and `FineStrategy` (Flat-rate/Tiered) implementations, resolved by a small registry and injected into the domain, never hard-coded as `if (type === ...)`. |
| **Observer** pattern | [`src/patterns/observer/EventBus.js`](src/patterns/observer/EventBus.js) (the Subject) plus [`src/observers/`](src/observers/) — `NotificationObserver`, `AuditLogObserver`, `StatsObserver` all subscribe independently to the same events. |
| Reusable utility modules | [`src/utils/`](src/utils/) — `idGenerator.js`, `dateUtils.js`, `validators.js`, none of which know anything about libraries; reused across models, service and tests. |
| Interface-like abstractions | [`src/interfaces/`](src/interfaces/) — `Repository`, `LendingStrategy`, `FineStrategy`, `Observer` are abstract base classes that reject direct instantiation and throw on any unimplemented method, so a caller can depend on the shape without a concrete class. |
| Dependency injection | [`src/services/LibraryService.js`](src/services/LibraryService.js) — every collaborator (repositories, factory, strategy registry, fine strategy, event bus) arrives through the constructor. [`src/composition.js`](src/composition.js) is the single place that wires concrete classes together; [`test/libraryService.test.js`](test/libraryService.test.js) proves the payoff by injecting fakes instead. |

## Structure

```
src/
├── interfaces/     # Repository, LendingStrategy, FineStrategy, Observer — the contracts
├── utils/          # idGenerator, dateUtils, validators — reusable, library-agnostic
├── models/
│   ├── items/       # LibraryItem (abstract) + Book, DVD, Magazine
│   ├── Member.js     # holds a LendingStrategy, never a membership-type string
│   └── Loan.js
├── repositories/
│   └── InMemoryRepository.js   # one generic implementation, reused for items/members/loans
├── patterns/
│   ├── factory/     # LibraryItemFactory
│   ├── strategy/     # lending/ and fine/ strategies + a registry for lending tiers
│   └── observer/     # EventBus (the Subject) + the LibraryEvents enum
├── observers/       # NotificationObserver, AuditLogObserver, StatsObserver
├── services/
│   └── LibraryService.js   # the orchestrator — DI in, events out, no business rules of its own
├── composition.js   # the only file that imports concrete classes and wires them together
└── demo.js          # runnable walkthrough of every pattern above
test/
└── libraryService.test.js   # DI-enabled unit tests using fakes, not the real EventBus/strategies
```

## Design notes

- **`LibraryService` has no business logic of its own.** Loan limits and periods live on
  the injected `LendingStrategy`; the fine formula lives on the injected `FineStrategy`;
  eligibility lives on `Member`. The service only sequences calls and publishes events —
  swap any one of those collaborators and nothing else changes.
- **The Factory is open for extension.** `demo.js` registers a brand-new `AUDIOBOOK` type
  at runtime, on a separate factory instance, without touching `LibraryItemFactory`,
  `Book`, `DVD`, or `Magazine`.
- **The interfaces are enforced, not just documented.** `new LibraryItem(...)` or
  `new Repository(...)` throws immediately — a `new.target` guard makes "abstract" a
  runtime fact, and an unoverridden method throws the moment it's called.
- **Testability is the point of the DI.** The unit tests never touch `InMemoryRepository`'s
  real sibling classes or the real `EventBus` where it isn't needed — a `SpyEventBus` and a
  `FixedFineStrategy` are enough to verify `LibraryService`'s sequencing in isolation.

## Running it

```bash
npm run demo   # walks through Factory, Strategy, Observer and the interface guards
npm test       # 5 unit tests exercising LibraryService via dependency injection
```

Requires Node.js ≥ 18 (ES modules, built-in `node:test` runner, no external dependencies).
