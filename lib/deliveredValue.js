// See CONTRACT.md and TASK.md.
// Today only the units of the last count are read: a closed row, used units and units of an earlier purchase come out wrong.
export const deliveredValue = (row) => {
    const units = Number(row.arrived) || 0;
    return { units, value: units * row.price, open: row.due - units };
};
