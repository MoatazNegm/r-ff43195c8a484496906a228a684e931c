# Task: what was delivered on a purchase row

Units of a row are bought from outside. A list shows for each row what is owed and what was delivered. Today the delivered side reads only the last count of
arrived units. That count is emptied when the order is closed, so a closed row reads "0 delivered" although its units came and are owed. Units that were used
straight away, without anybody counting them as arrived, are missing too. Write the reading that puts this right. `CONTRACT.md` explains the fields and has
samples. Change only `lib/deliveredValue.js`.

## `deliveredValue(row)` returns `{ units, value, open }`

**1. A kept row** (`kept` is exactly `true`): everything that is due was delivered. `units` = `due`, `value` = `due * price` (with `due` as it is read, not
rounded), `open` = 0. No other field is looked at.

**2. Any other row:**
- *Arrived now* = `arrived` less `earlier`, never below 0.
- *Used now* = units used on the present purchase:
  - `usedUp` is exactly `true`: `held` less `usedBefore`; here an unknown `usedBefore` counts as 0;
  - otherwise `used` less `usedBefore`; here an unknown `usedBefore` means that nothing can be told, and used now is 0.
  - Never below 0 and never above `held`.
- `units` = the **higher** of the two. They are never added up: a used unit may be one of the arrived ones.
- `value` = `units * price`. When `fixedValue` is known: `fixedValue` for the units that arrived now, plus `price` for each unit of `units` beyond them.
- `open` = `due` less `units`, never below 0.

`units` and `open` are rounded to 3 decimals in both cases (units can be parts of a whole, such as 0.3 - 0.1). `value` of any other row uses the rounded `units`. `value` itself is
not rounded: the caller adds up first and rounds last.

## Odd data
Stored values can be any JSON value. A number counts when it is a finite number or text that is one (`'2'`, `' 2 '`). Everything else (`''`, `'x'`, `null`,
`true`, lists, objects) is unknown. An unknown `due`, `held`, `arrived`, `earlier`, `used` or `price` counts as 0; an unknown `usedBefore` or `fixedValue` is
treated as missing. A number below 0 counts as 0, except in `price` and `fixedValue`, which are taken as they are. `row` itself may be missing or no object: the
result is then `{ units: 0, value: 0, open: 0 }`. Nothing throws for JSON data, and no result is `NaN` or `-0`.

## Rules
- Change no argument. Stored data is customer data: nothing is deleted or rewritten, here or by a caller because of your code.
- No dependencies, no other exports needed. Keep it short and plain.
- Add your own tests under `test/`: each rule above and the samples of the contract. `npm test` must pass.

## Done when
`npm test` passes and the function does what is written here. We run more tests of our own.
