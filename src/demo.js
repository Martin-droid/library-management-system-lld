/**
 * Executable walkthrough of the core components.
 * Run with: node src/demo.js
 */
import { buildLibrary } from './composition.js';
import { LibraryItemFactory } from './patterns/factory/LibraryItemFactory.js';
import { LibraryItem } from './models/items/LibraryItem.js';
import { formatDate } from './utils/dateUtils.js';

const line = (t = '') => console.log(t);
const rule = (title) => { line(); line('─'.repeat(70)); line(`  ${title}`); line('─'.repeat(70)); };
const show = (label, result) =>
  line(`  ${result.ok ? '✅' : '⛔'} ${label}${result.ok ? '' : `: ${result.reason}`}`);

const DAY0 = new Date(2026, 0, 5);
const { library, notifications, auditLog, stats } = buildLibrary();

// ── Factory pattern ──────────────────────────────────────────────────────
rule('Factory — LibraryItemFactory builds the right subclass from a type string');
const book1 = library.addItem('BOOK', { id: 'IT-001', title: 'Clean Code', replacementCost: 4500, author: 'Robert C. Martin', isbn: '978-0132350884' });
const book2 = library.addItem('BOOK', { id: 'IT-002', title: 'Clean Code', replacementCost: 4500, author: 'Robert C. Martin', isbn: '978-0132350884' });
const dvd = library.addItem('DVD', { id: 'IT-003', title: 'The Matrix', replacementCost: 1500, director: 'The Wachowskis', durationMinutes: 136 });
const magazine = library.addItem('MAGAZINE', { id: 'IT-004', title: 'National Geographic', replacementCost: 300, issueNumber: '2026-01' });
[book1, book2, dvd, magazine].forEach((item) => line(`  ${item.describe()}`));

line();
line('  Registering a new type at runtime — no existing code changes (open/closed):');
class Audiobook extends LibraryItem {
  #narrator;
  constructor({ id, title, replacementCost, narrator }) {
    super({ id, title, replacementCost });
    this.#narrator = narrator;
  }
  describe() { return `"${this.title}" narrated by ${this.#narrator} — ${this.status}`; }
}
const extendedFactory = new LibraryItemFactory().register('AUDIOBOOK', Audiobook);
const audiobook = extendedFactory.create('AUDIOBOOK', { id: 'IT-005', title: 'Dune', replacementCost: 2000, narrator: 'Scott Brick' });
line(`  ${audiobook.describe()}`);

// ── Strategy pattern ─────────────────────────────────────────────────────
rule('Strategy — lending rules vary by membership without any if/switch in LibraryService');
const amina = library.registerMember({ id: 'M-1001', name: 'Amina Yusuf', email: 'amina@example.com', membershipType: 'STANDARD' });
const brian = library.registerMember({ id: 'M-1002', name: 'Brian Otieno', email: 'brian@example.com', membershipType: 'PREMIUM' });
line(`  Amina (STANDARD): limit ${amina.lendingStrategy.getLoanLimit()}, period ${amina.lendingStrategy.getLoanPeriodDays()}d`);
line(`  Brian (PREMIUM):  limit ${brian.lendingStrategy.getLoanLimit()}, period ${brian.lendingStrategy.getLoanPeriodDays()}d`);

rule('Issue Book — due date comes from the member\'s strategy');
const issue1 = library.issueItem('M-1001', 'IT-001', { asOf: DAY0 });
show('Amina borrows Clean Code (copy 1)', issue1);
line(`  Due date: ${formatDate(issue1.loan.dueDate)} (14 days, STANDARD strategy)`);

const issue2 = library.issueItem('M-1002', 'IT-003', { asOf: DAY0 });
show('Brian borrows The Matrix', issue2);
line(`  Due date: ${formatDate(issue2.loan.dueDate)} (21 days, PREMIUM strategy)`);

rule('Issue rejected — copy already out');
show('Someone else tries copy 1 of Clean Code', library.issueItem('M-1002', 'IT-001', { asOf: DAY0 }));

rule('Issue rejected — loan limit reached (Member + LendingStrategy collaboration)');
library.issueItem('M-1001', 'IT-002', { asOf: DAY0 });
library.issueItem('M-1001', 'IT-004', { asOf: DAY0 });
line(`  Amina now holds ${amina.activeLoanCount}/${amina.lendingStrategy.getLoanLimit()} loans`);
show('Amina tries a 4th item', library.issueItem('M-1001', 'IT-003', { asOf: DAY0 }));

// ── Observer pattern ─────────────────────────────────────────────────────
rule('Return on time — no fine, no notification');
const onTimeReturn = library.returnItem('IT-004', { asOf: new Date(2026, 0, 12) });
line(`  daysLate=${onTimeReturn.daysLate}, fine=${onTimeReturn.fine}`);

rule('Return late — FineStrategy assesses a fine, FINE_ASSESSED notifies observers');
const lateReturn = library.returnItem('IT-001', { asOf: new Date(2026, 0, 30) });
line(`  daysLate=${lateReturn.daysLate}, fine=${lateReturn.fine}`);
line(`  Notification outbox: ${notifications.outbox.length} message(s)`);
notifications.outbox.forEach((n) => line(`    · ${n.eventType} → member ${n.memberId}: fine ${n.fine ?? ''}`));

rule('Audit trail — AuditLogObserver heard every issue/return/fine event independently');
auditLog.entries.forEach((e) => line(`  ${formatDate(e.at)}  ${e.eventType.padEnd(15)} item=${e.itemId}`));

rule('Stats — StatsObserver subscribed to the same ITEM_ISSUED event, tracking separately');
stats.mostBorrowed().forEach((s) => line(`  ${s.itemId}: borrowed ${s.count}×`));

// ── Interface-like abstraction guard ─────────────────────────────────────
rule('Item state machine — illegal transitions throw, not just get discouraged');
try {
  book2.issue(); // already ISSUED from the loan-limit block above
} catch (err) {
  line(`  ⛔ Guard fired: ${err.message}`);
}

rule('Abstract classes reject direct instantiation');
try {
  new LibraryItem({ id: 'X', title: 'nope', replacementCost: 0 });
} catch (err) {
  line(`  ⛔ Guard fired: ${err.message}`);
}
line();
