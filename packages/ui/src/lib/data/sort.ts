import {pageLanguage} from '../language.js';

type Key = string | number;

export interface TableSort {
	/** Name of the column. */
	column: string;
	/** Direction. */
	direction: 'ascending' | 'descending';
}

/** Nothing, an empty text and `NaN` count as empty. */
export type SortValue = string | number | boolean | Date | null | undefined;

interface SortRule<Row> {
	/** Value of a row. */
	by: (row: Row) => SortValue;
	/** `last` (default): at the end in both directions. `least`: less than any other value. */
	empty?: 'last' | 'least';
}

/** A function is short for `{by}`. */
export type SortColumn<Row> = ((row: Row) => SortValue) | SortRule<Row>;

/** What the next click on the title of a column asks for: ascending, descending, then no order. */
export function nextSort(value: TableSort | undefined, column: string): TableSort | undefined {
	if (value?.column !== column) return {column, direction: 'ascending'};

	return value.direction === 'ascending' ? {column, direction: 'descending'} : undefined;
}

function toComparable(value: SortValue): string | number | undefined {
	const plain = value instanceof Date ? value.getTime() : typeof value === 'boolean' ? Number(value) : value;

	return plain === null || plain === '' || Number.isNaN(plain) ? undefined : plain;
}

export function sortRows<Row>(
	rows: readonly Row[],
	column: SortColumn<Row>,
	direction: TableSort['direction'],
	getKey: (row: Row) => Key,
	/** Values of rows that were sorted before. New rows are added. */
	remembered: Map<Key, SortValue> = new Map(),
): Row[] {
	const {by, empty = 'last'} = typeof column === 'function' ? {by: column} : column;
	// With the numbers in a text as numbers: A2 before A10
	const {compare} = new Intl.Collator(pageLanguage(), {numeric: true});
	const sign = direction === 'ascending' ? 1 : -1;

	const entries = rows.map(row => {
		const key = getKey(row);
		if (!remembered.has(key)) remembered.set(key, by(row));

		return {row, value: toComparable(remembered.get(key))};
	});

	// Rows with the same value keep their order, in both directions.
	return entries
		.sort(({value: a}, {value: b}) => {
			if (a === undefined || b === undefined) return (Number(a === undefined) - Number(b === undefined)) * (empty === 'last' ? 1 : -sign);

			return sign * (typeof a === 'number' && typeof b === 'number' ? a - b : compare(String(a), String(b)));
		})
		.map(({row}) => row);
}
