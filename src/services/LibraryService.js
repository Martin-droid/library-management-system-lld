import { addDays } from '../utils/dateUtils.js';
import { createIdGenerator } from '../utils/idGenerator.js';
import { LibraryEvents } from '../patterns/observer/EventBus.js';
import { Loan } from '../models/Loan.js';
import { Member } from '../models/Member.js';

/**
 * The Application layer. Every collaborator arrives through the
 * constructor — repositories, the item factory, the lending-strategy
 * registry, a fine strategy, and the event bus — so a test can swap any of
 * them for a fake without touching this class (dependency injection).
 *
 * `LibraryService` contains no business rule of its own: eligibility lives
 * on `Member`, borrowing limits live on the injected `LendingStrategy`, the
 * fine formula lives on the injected `FineStrategy`. This class only
 * sequences calls and publishes events.
 */
export class LibraryService {
  #itemRepository;
  #memberRepository;
  #loanRepository;
  #itemFactory;
  #lendingStrategyRegistry;
  #fineStrategy;
  #eventBus;
  #nextLoanId;

  constructor({
    itemRepository,
    memberRepository,
    loanRepository,
    itemFactory,
    lendingStrategyRegistry,
    fineStrategy,
    eventBus,
    idGenerator = createIdGenerator('LN'),
  }) {
    this.#itemRepository = itemRepository;
    this.#memberRepository = memberRepository;
    this.#loanRepository = loanRepository;
    this.#itemFactory = itemFactory;
    this.#lendingStrategyRegistry = lendingStrategyRegistry;
    this.#fineStrategy = fineStrategy;
    this.#eventBus = eventBus;
    this.#nextLoanId = idGenerator;
  }

  addItem(type, data) {
    const item = this.#itemFactory.create(type, data);
    return this.#itemRepository.add(item);
  }

  registerMember({ id, name, email, membershipType }) {
    const lendingStrategy = this.#lendingStrategyRegistry.resolve(membershipType);
    return this.#memberRepository.add(new Member({ id, name, email, lendingStrategy }));
  }

  issueItem(memberId, itemId, { asOf = new Date() } = {}) {
    const member = this.#memberRepository.findById(memberId);
    if (!member) return { ok: false, reason: `Unknown member ${memberId}` };

    const item = this.#itemRepository.findById(itemId);
    if (!item) return { ok: false, reason: `Unknown item ${itemId}` };

    const eligibility = member.canBorrow();
    if (!eligibility.allowed) return { ok: false, reason: eligibility.reason };

    if (item.status !== 'AVAILABLE') return { ok: false, reason: `Item ${itemId} is ${item.status}` };

    const dueDate = addDays(asOf, member.lendingStrategy.getLoanPeriodDays());
    const loan = new Loan({ id: this.#nextLoanId(), itemId, memberId, issueDate: asOf, dueDate });

    item.issue();
    member.recordLoan();
    this.#loanRepository.add(loan);

    this.#eventBus.publish(LibraryEvents.ITEM_ISSUED, { itemId, memberId, loanId: loan.id, dueDate, at: asOf });
    return { ok: true, loan };
  }

  returnItem(itemId, { asOf = new Date() } = {}) {
    const item = this.#itemRepository.findById(itemId);
    if (!item) return { ok: false, reason: `Unknown item ${itemId}` };

    const loan = this.#loanRepository.findWhere((l) => l.itemId === itemId && l.isOpen)[0];
    if (!loan) return { ok: false, reason: `No open loan for item ${itemId}` };

    loan.close(asOf);
    const member = this.#memberRepository.findById(loan.memberId);
    member.recordReturn();
    item.returnItem();

    const daysLate = loan.daysLate(asOf);
    const fine = this.#fineStrategy.calculateFine(daysLate, item.replacementCost);
    if (fine > 0) {
      member.addFine(fine);
      this.#eventBus.publish(LibraryEvents.FINE_ASSESSED, { itemId, memberId: member.id, loanId: loan.id, fine, at: asOf });
    }

    this.#eventBus.publish(LibraryEvents.ITEM_RETURNED, { itemId, memberId: member.id, loanId: loan.id, daysLate, fine, at: asOf });
    return { ok: true, loan, daysLate, fine };
  }

  search(query) {
    const needle = query.toLowerCase();
    return this.#itemRepository.findWhere((item) => item.title.toLowerCase().includes(needle));
  }
}
