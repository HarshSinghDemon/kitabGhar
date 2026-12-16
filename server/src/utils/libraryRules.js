const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function toDateOnly(dateInput = new Date()) {
  const d = new Date(dateInput);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function formatDateOnly(dateInput = new Date()) {
  return toDateOnly(dateInput).toISOString().slice(0, 10);
}

export function addDays(dateInput, days) {
  const base = toDateOnly(dateInput);
  base.setUTCDate(base.getUTCDate() + Number(days));
  return base.toISOString().slice(0, 10);
}

export function calculateOverdueDays(dueDate, returnDate = new Date()) {
  const due = toDateOnly(dueDate);
  const ret = toDateOnly(returnDate);
  const diff = Math.floor((ret.getTime() - due.getTime()) / MS_PER_DAY);
  return Math.max(0, diff);
}

export function calculateOverdueFine(dueDate, returnDate = new Date(), finePerDay = 5) {
  const daysOverdue = calculateOverdueDays(dueDate, returnDate);
  const amount = Number((daysOverdue * Number(finePerDay || 0)).toFixed(2));
  return { daysOverdue, amount };
}

export function computeRenewalDueDate(currentDueDate, extendDays = 14) {
  return addDays(currentDueDate, extendDays);
}
