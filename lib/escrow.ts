export type EscrowTransactionLike = {
  transaction_date: string | Date;
  principal_effect_cents: string | number | bigint;
};

function isoDate(value: string | Date) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

function daysBetweenExclusiveEnd(startIso: string, endIso: string) {
  const result: string[] = [];
  const date = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  while (date < end) {
    result.push(date.toISOString().slice(0, 10));
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return result;
}

function isLeapYear(year: number) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function calculateDailyPrincipalBalances(transactions: EscrowTransactionLike[], periodStart: string, periodEnd: string) {
  if (periodEnd <= periodStart) throw new Error('interest period end must be after period start');
  // Named-order declaration (ADJ-7): the date sort below canonicalizes processing order,
  // but all arithmetic is exact integer (BigInt) addition, which commutes - so every
  // output value is mathematically permutation-invariant in the input regardless of
  // sort stability or intra-day ordering. Aggregation order here is non-semantic for
  // numerics; the sort exists for deterministic day-by-day traversal only.
  const sorted = [...transactions].sort((a, b) => isoDate(a.transaction_date).localeCompare(isoDate(b.transaction_date)));
  let principal = sorted.filter((row) => isoDate(row.transaction_date) < periodStart).reduce((sum, row) => sum + BigInt(row.principal_effect_cents), 0n);
  const rows = [];
  for (const date of daysBetweenExclusiveEnd(periodStart, periodEnd)) {
    const todays = sorted.filter((row) => isoDate(row.transaction_date) === date);
    for (const row of todays) principal += BigInt(row.principal_effect_cents);
    rows.push({ balanceDate: date, closingPrincipalCents: principal, sourceTransactionCount: todays.length });
  }
  return rows;
}

export function calculateExactSimpleInterestCents(dailyBalances: { balanceDate: string; closingPrincipalCents: bigint | number | string }[], ratePercent: string | number) {
  const rateMillionths = BigInt(Math.round(Number(ratePercent) * 1_000_000));
  if (rateMillionths < 0n) throw new Error('interest rate cannot be negative');
  const principalDaysByDenominator = new Map<number, bigint>();
  for (const row of dailyBalances) {
    const year = Number(row.balanceDate.slice(0, 4));
    const denominator = isLeapYear(year) ? 366 : 365;
    principalDaysByDenominator.set(denominator, (principalDaysByDenominator.get(denominator) ?? 0n) + BigInt(row.closingPrincipalCents));
  }
  // Exact rational arithmetic with common actual-day denominators 365 and 366.
  const commonDenominator = 100_000_000n * 365n * 366n;
  let numerator = 0n;
  for (const [denominator, principalDays] of principalDaysByDenominator) {
    numerator += principalDays * rateMillionths * (365n * 366n / BigInt(denominator));
  }
  const interestCents = (numerator + commonDenominator / 2n) / commonDenominator;
  const principalDayCents = [...principalDaysByDenominator.values()].reduce((sum, value) => sum + value, 0n);
  return {
    interestCents,
    principalDayCents,
    rateMillionths,
    roundingRule: 'Exact rational simple interest using actual daily closing principal, actual/actual leap-year denominator, rounded half up once at final cent calculation.'
  };
}
