# Contract: lib/deliveredValue.js

```
deliveredValue(row: any) -> { units: number, value: number, open: number }
```
`units`: how many units count as delivered. `value`: their value. `open`: how many units are still to come.

## Who calls it
A list of accounts and a detail page ask it once for each purchase row and add up the results, often for thousands of rows. Both must show the same
figures. Next to them stands the debt of the row, which the caller computes as `due * price`; of a closed row that is a statement the other
side gets too, so the delivered value must equal it exactly.

## Fields of `row` (all may be missing)
| field | meaning |
|---|---|
| `due` | units the row is owed for. It can be more than `held`: units that others took from the row are still owed on it |
| `price` | price of one unit, tax included. It can be below 0 (a credit) |
| `kept` | `true`: the order was closed and the row stayed, cut down to the units that had arrived or had been used |
| `held` | units the row itself holds now |
| `arrived` | units counted as arrived, in total over all purchases of the same row. More than `due` is possible (the other side sent more) |
| `earlier` | of `arrived`: units that came on an earlier, undone purchase. They are counted elsewhere |
| `used` | units used so far, arrived or not |
| `usedBefore` | of `used`: units used before the present purchase. Missing or `null`: nobody knows |
| `usedUp` | `true`: nothing is left of what the row held, it was all used |
| `fixedValue` | the value of the arrived units, when it was fixed on arrival (the price may have changed since). Missing or `null`: not fixed |

## Samples
`R` stands for `{ due: 3, price: 114, held: 3 }`.

| call | units | value | open |
|---|---|---|---|
| `deliveredValue(R)` | 0 | 0 | 3 |
| `deliveredValue({ ...R, arrived: 1 })` | 1 | 114 | 2 |
| `deliveredValue({ ...R, arrived: 5 })` | 5 | 570 | 0 |
| `deliveredValue({ ...R, due: 2, kept: true, arrived: 0 })` | 2 | 228 | 0 |
| `deliveredValue({ ...R, arrived: 1, earlier: 1 })` | 0 | 0 | 3 |
| `deliveredValue({ ...R, used: 2, usedBefore: 0 })` | 2 | 228 | 1 |
| `deliveredValue({ ...R, used: 2, usedBefore: 1 })` | 1 | 114 | 2 |
| `deliveredValue({ ...R, used: 2 })` | 0 | 0 | 3 |
| `deliveredValue({ ...R, arrived: 1, used: 2, usedBefore: 0 })` | 2 | 228 | 1 |
| `deliveredValue({ ...R, usedUp: true })` | 3 | 342 | 0 |
| `deliveredValue({ ...R, usedUp: true, usedBefore: 1 })` | 2 | 228 | 1 |
| `deliveredValue({ ...R, arrived: 1, fixedValue: 100 })` | 1 | 100 | 2 |
| `deliveredValue({ ...R, arrived: 1, fixedValue: 100, used: 3, usedBefore: 0 })` | 3 | 328 | 0 |
