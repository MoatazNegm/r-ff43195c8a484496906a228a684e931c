import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveredValue } from '../lib/deliveredValue.js';

test('units that arrived on an open row count, as today', () => {
    assert.deepEqual(deliveredValue({ due: 3, price: 114, held: 3, arrived: 1 }), { units: 1, value: 114, open: 2 });
    assert.deepEqual(deliveredValue({ due: 3, price: 114, held: 3, arrived: 3 }), { units: 3, value: 342, open: 0 });
});
