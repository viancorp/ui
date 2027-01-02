import {sortRows, type SortColumn, type SortValue, type TableSort} from './sort.js';

type Key = string | number;

interface RowSortOptions<Row> {
	/** All rows, in the order of the page. */
	getRows: () => readonly Row[];
	/** Key of a row. */
	getKey: (row: Row) => Key;
	/** For each column a function that returns the value of a row, or `{by, empty}`. */
	columns: Record<string, SortColumn<Row>>;
}

/**
 * Sorts the rows of a table whose data is all there. The values count as they were at the click on the title: nothing moves while someone types or counts
 * arrive. A new row goes where its value belongs.
 */
export class RowSort<Row> {
	private readonly options: RowSortOptions<Row>;
	private current = $state.raw<TableSort>();
	private remembered = new Map<Key, SortValue>();

	readonly rows: readonly Row[] = $derived.by(() => {
		const rows = this.options.getRows();
		const column = this.current && this.options.columns[this.current.column];

		return this.current && column ? sortRows(rows, column, this.current.direction, this.options.getKey, this.remembered) : rows;
	});

	constructor(options: RowSortOptions<Row>) {
		this.options = options;
	}

	/** Column and direction. `undefined`: order of the page. */
	get value(): TableSort | undefined {
		return this.current;
	}

	set value(next: TableSort | undefined) {
		this.remembered = new Map();
		this.current = next;
	}
}
