// See CONTRACT.md and TASK.md.

// A finite number, or text that is one; anything else is unknown (undefined).
const read = (x) => {
    const n = typeof x === 'number' || (typeof x === 'string' && x.trim() !== '') ? Number(x) : NaN;
    return Number.isFinite(n) ? n : undefined;
};
// A count of units: unknown and below 0 are 0.
const count = (x) => Math.max(0, read(x) ?? 0);
// toFixed does not overflow on huge numbers, unlike multiplying by 1000.
const round = (n) => Number(n.toFixed(3));

const usedNow = (row) => {
    const held = count(row.held);
    const known = read(row.usedBefore) !== undefined;
    let used = 0;
    if (row.usedUp === true) used = held - count(row.usedBefore);
    else if (known) used = count(row.used) - count(row.usedBefore);
    return Math.min(held, Math.max(0, used));
};

export const deliveredValue = (row) => {
    const r = row ?? {};
    const due = count(r.due);
    const price = read(r.price) ?? 0;
    // "+ 0" turns -0 (nothing at a credit price) into 0.
    if (r.kept === true) return { units: round(due), value: due * price + 0, open: 0 };

    const arrived = Math.max(0, count(r.arrived) - count(r.earlier));
    const units = round(Math.max(arrived, usedNow(r)));
    const fixed = read(r.fixedValue);
    // The fixed value belongs to the units that arrived now: with none of them it does not count.
    const counted = round(arrived);
    const value = fixed !== undefined && counted > 0 ? fixed + (units - counted) * price : units * price;
    return { units, value: value + 0, open: round(Math.max(0, due - units)) };
};
