import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveredValue } from '../lib/deliveredValue.js';

const R = Object.freeze({ due: 3, price: 114, held: 3 });
// assert.deepEqual from node:assert/strict tells -0 and 0 apart.
const is = (row, units, value, open) => assert.deepEqual(deliveredValue(row), { units, value, open }, JSON.stringify(row));

test('every sample of the contract', () => {
    is(R, 0, 0, 3);
    is({ ...R, arrived: 1 }, 1, 114, 2);
    is({ ...R, arrived: 5 }, 5, 570, 0);
    is({ ...R, due: 2, kept: true, arrived: 0 }, 2, 228, 0);
    is({ ...R, arrived: 1, earlier: 1 }, 0, 0, 3);
    is({ ...R, used: 2, usedBefore: 0 }, 2, 228, 1);
    is({ ...R, used: 2, usedBefore: 1 }, 1, 114, 2);
    is({ ...R, used: 2 }, 0, 0, 3);
    is({ ...R, arrived: 1, used: 2, usedBefore: 0 }, 2, 228, 1);
    is({ ...R, usedUp: true }, 3, 342, 0);
    is({ ...R, usedUp: true, usedBefore: 1 }, 2, 228, 1);
    is({ ...R, arrived: 1, fixedValue: 100 }, 1, 100, 2);
    is({ ...R, arrived: 1, fixedValue: 100, used: 3, usedBefore: 0 }, 3, 328, 0);
});

test('a kept row delivered all that is due, whatever else it says', () => {
    is({ due: 4, price: 10, kept: true, arrived: 9, earlier: 9, used: 1, usedUp: true, fixedValue: 5 }, 4, 40, 0);
    is({ due: 1.23456, price: 1000, kept: true }, 1.235, 1.23456 * 1000, 0);
    is({ due: '2', price: ' 3 ', kept: true }, 2, 6, 0);
    for (const kept of ['true', 1, false, null]) is({ ...R, kept }, 0, 0, 3);
});

test('arrived now is never below 0', () => {
    is({ ...R, arrived: 1, earlier: 4 }, 0, 0, 3);
    is({ ...R, arrived: 3, earlier: 1 }, 2, 228, 1);
});

test('used now stays between 0 and held', () => {
    is({ ...R, used: 9, usedBefore: 0 }, 3, 342, 0);
    is({ ...R, used: 1, usedBefore: 2 }, 0, 0, 3);
    is({ ...R, usedUp: true, usedBefore: 5 }, 0, 0, 3);
    is({ ...R, used: 2, usedBefore: null }, 0, 0, 3);
    is({ ...R, used: 2, usedBefore: 'x' }, 0, 0, 3);
    is({ ...R, usedUp: true, usedBefore: 'x' }, 3, 342, 0);
    is({ ...R, used: 2, usedBefore: -1 }, 2, 228, 1);
    is({ ...R, usedUp: 'true' }, 0, 0, 3);
});

test('fixedValue', () => {
    is({ ...R, arrived: 2, fixedValue: '100' }, 2, 100, 1);
    is({ ...R, arrived: 1, fixedValue: 0 }, 1, 0, 2);
    is({ ...R, arrived: 1, fixedValue: -50 }, 1, -50, 2);
    is({ ...R, arrived: 1, fixedValue: null }, 1, 114, 2);
    is({ ...R, arrived: 1, fixedValue: 'x' }, 1, 114, 2);
    is({ ...R, fixedValue: 100 }, 0, 0, 3);
    is({ ...R, arrived: 1, earlier: 1, fixedValue: 100, used: 2, usedBefore: 0 }, 2, 228, 1);
    is({ ...R, arrived: 0.3, earlier: 0.1, fixedValue: 100 }, 0.2, 100, 2.8);
});

test('units and open are rounded to 3 decimals, value is not', () => {
    is({ due: 1, price: 10, arrived: 0.3, earlier: 0.1 }, 0.2, 2, 0.8);
    is({ due: 1, price: 0.1, arrived: 0.33349 }, 0.333, 0.333 * 0.1, 0.667);
    is({ due: 3, price: 1, held: 1, used: 0.3, usedBefore: 0.1 }, 0.2, 0.2, 2.8);
});

test('a credit price gives a value below 0, and never -0', () => {
    is({ ...R, price: -5, arrived: 2 }, 2, -10, 1);
    is({ ...R, price: -5 }, 0, 0, 3);
    is({ due: 0, price: -5, kept: true }, 0, 0, 0);
    is({ due: -0, price: -0, arrived: -0 }, 0, 0, 0);
    is({ ...R, price: -0, arrived: 1 }, 1, 0, 2);
});

test('only finite numbers and text that is one count', () => {
    is({ due: ' 3 ', price: '2', held: '3', arrived: '1' }, 1, 2, 2);
    for (const bad of ['', '  ', 'x', null, true, [], [2], {}, NaN, Infinity, 'Infinity']) {
        is({ due: bad, price: bad, held: bad, arrived: bad, earlier: bad, used: bad, usedBefore: bad, fixedValue: bad }, 0, 0, 0);
        is({ ...R, price: bad, arrived: 1 }, 1, 0, 2);
        is({ ...R, arrived: bad }, 0, 0, 3);
    }
});

test('a number below 0 counts as 0', () => {
    is({ due: -3, price: 2, held: -1, arrived: -2, earlier: -5, used: -1, usedBefore: 0 }, 0, 0, 0);
    is({ ...R, arrived: 1, earlier: -5 }, 1, 114, 2);
});

test('a missing row or no object gives zeros', () => {
    for (const row of [undefined, null, 0, 7, '', 'x', true, [], {}]) is(row, 0, 0, 0);
});

test('huge numbers never give NaN', () => {
    for (const row of [{ due: 1e308, arrived: 1e308 }, { due: 1e308, price: 0, kept: true }]) {
        assert.ok(Object.values(deliveredValue(row)).every((n) => !Number.isNaN(n)));
    }
});

test('the row is not changed', () => {
    const row = { ...R, arrived: '1', used: 2, usedBefore: 0, fixedValue: 100 };
    const before = { ...row };
    deliveredValue(Object.freeze(row));
    assert.deepEqual(row, before);
});
