import {describe, expect, it} from 'vitest';
import {RowSort} from '../../src/lib/data/row-sort.svelte.js';
import {nextSort, sortRows, type SortColumn, type SortValue} from '../../src/lib/data/sort.js';

interface Row {
	id: number;
	value: SortValue;
}

const rowsOf = (...values: SortValue[]): Row[] => values.map((value, id) => ({id, value}));
const byValue = ({value}: Row) => value;
const sorted = (values: SortValue[], direction: 'ascending' | 'descending', column: SortColumn<Row> = byValue) =>
	sortRows(rowsOf(...values), column, direction, ({id}) => id).map(byValue);

it('goes from ascending to descending to no order, and starts anew with another column', () => {
	const first = nextSort(undefined, 'a');
	const second = nextSort(first, 'a');

	expect([first, second, nextSort(second, 'a')]).toEqual([{column: 'a', direction: 'ascending'}, {column: 'a', direction: 'descending'}, undefined]);
	expect(nextSort(second, 'b')).toEqual({column: 'b', direction: 'ascending'});
});

describe('sortRows', () => {
	it.each([
		[[10, 9, 100], [9, 10, 100]],
		[['A10', 'a2', 'B1', 'à3'], ['a2', 'à3', 'A10', 'B1']],
		[[true, false], [false, true]],
		[[new Date(2027, 1), new Date(2026, 1)], [new Date(2026, 1), new Date(2027, 1)]],
	] as SortValue[][][])('sorts %j', (values, result) => {
		expect(sorted(values, 'ascending')).toEqual(result);
		expect(sorted(values, 'descending')).toEqual([...result].reverse());
	});

	it('leaves the empty ones at the end, in both directions', () => {
		expect(sorted([null, 2, '', 0, NaN], 'ascending')).toEqual([0, 2, null, '', NaN]);
		expect(sorted([null, 2, 0], 'descending')).toEqual([2, 0, null]);
	});

	it('can count the empty ones as the least', () => {
		const column: SortColumn<Row> = {by: byValue, empty: 'least'};

		expect(sorted([2, null, 0], 'ascending', column)).toEqual([null, 0, 2]);
		expect(sorted([2, null, 0], 'descending', column)).toEqual([2, 0, null]);
	});

	it('keeps the order of equal rows, in both directions', () => {
		const ids = (direction: 'ascending' | 'descending') => sortRows(rowsOf(1, 0, 1, 0), byValue, direction, ({id}) => id).map(({id}) => id);

		expect([ids('ascending'), ids('descending')]).toEqual([[1, 3, 0, 2], [0, 2, 1, 3]]);
	});
});

describe('RowSort', () => {
	it('sorts by the values at the click, and puts new rows where they belong', () => {
		let rows = rowsOf(3, 1, 2);
		// Outside of a component $derived is worked out with every read.
		const sort = new RowSort({getRows: () => rows, getKey: ({id}) => id, columns: {value: byValue}});
		const ids = () => sort.rows.map(({id}) => id);
		expect(ids()).toEqual([0, 1, 2]);

		sort.value = {column: 'value', direction: 'ascending'};
		expect(ids()).toEqual([1, 2, 0]);

		// 1 is counted up, and a row with 1.5 arrives
		rows = [{id: 0, value: 3}, {id: 1, value: 9}, {id: 2, value: 2}, {id: 3, value: 1.5}];
		expect(ids()).toEqual([1, 3, 2, 0]);

		sort.value = {column: 'value', direction: 'descending'};
		expect(ids()).toEqual([1, 0, 2, 3]);

		sort.value = undefined;
		expect(ids()).toEqual([0, 1, 2, 3]);
	});
});
