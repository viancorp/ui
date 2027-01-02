<script lang="ts" module>
	import type {HTMLTableAttributes} from 'svelte/elements';
	import type {Length, SpacingProps} from '../style.js';

	/** How wide a column is: pixels, a share ("30%"), any CSS length, `auto` for what the others leave, or that but never less than `atLeast` */
	export type TableColumn = Length | {atLeast: Length};

	export interface TableProps extends Omit<HTMLTableAttributes, 'width'>, SpacingProps {
		/** Less padding and lines between columns. */
		dense?: boolean;
		/** Fixed column widths. */
		columns?: TableColumn[];
		/** Vertical alignment of the header cells. */
		titleAlign?: 'top' | 'middle' | 'bottom';
	}
</script>

<script lang="ts">
	import {length, styles, takeSpacing} from '../style.js';

	let {dense = false, columns, titleAlign = 'bottom', class: className, style, children, ...props}: TableProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	const isLeast = (column: TableColumn) => typeof column === 'object';
	const widthOf = (column: TableColumn) => length(typeof column === 'object' ? column.atLeast : column);
	/** All columns at their least: below that the table is wider than its place. */
	const least = $derived(columns?.some(isLeast) && `min-width:calc(${columns.filter(column => column !== 'auto').map(widthOf).join(' + ')})`);
</script>

<table {...rest} class={['table', {dense, fixed: columns}, className]} style={styles(least, `--title-align:${titleAlign}`, spacing, style)}>
	{#if columns}
		<colgroup>{#each columns as column, i (i)}<col style:width={isLeast(column) ? undefined : widthOf(column)}/>{/each}</colgroup>
	{/if}

	{@render children?.()}
</table>

<style>
	/* Not `collapse`, which knows no round corners */
	.table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
		font-family: var(--ui-font);
		font-variant-numeric: tabular-nums;
	}

	.fixed {
		table-layout: fixed;
	}

	.table :global(td),
	.table :global(th) {
		padding: 8px;
		overflow-wrap: break-word;
	}

	/* The line between rows is a shadow, which takes no height. */
	.table :global(td) {
		box-shadow: inset 0 -1px var(--ui-table-line);
		font-size: var(--ui-table-font-size);
	}

	.table :global(tr:last-child > td) {
		box-shadow: none;
	}

	.table :global(th) {
		position: var(--ui-table-header);
		z-index: var(--ui-z-titles);
		top: var(--ui-table-header-top);
		background-color: var(--ui-surface);
		line-height: 18px;
		text-align: left;
	}

	/* The cells inherit it, so an app's own `th {vertical-align: top}` counts: for titles with a field above the word. */
	.table :global(thead) {
		vertical-align: var(--title-align);
	}

	.table :global(th:where(:first-child)) {
		border-top-left-radius: 6px;
	}

	.table :global(th:where(:last-child)) {
		border-top-right-radius: 6px;
	}

	.table :global(:where(tfoot) th) {
		position: static;
		box-shadow: inset 0 1px var(--ui-border);
		border-radius: 0;
		background: none;
	}

	/* `:where()` leaves the last word to an app's own style of a cell. */
	.table :global(:is(td, th):where([data-number])) {
		text-align: right;
		white-space: nowrap;
	}

	.table :global(td:where([data-empty])) {
		padding: 40px 16px;
		color: var(--ui-text-dimmed);
		text-align: center;
	}

	/* What a row or a cell is, in colour. `={false}` is as good as nothing. */
	.table :global(:is(tr, td):where([data-strong]:not([data-strong='false']))) {
		color: var(--ui-text-strong);
	}

	/* All of it, also what is `data-strong` in other rows */
	.table :global(:is(tr, td):where([data-faded]:not([data-faded='false']), [data-faded]:not([data-faded='false']) > *)) {
		color: var(--ui-text-dimmed);
	}

	.table :global(tr:where([data-chosen]:not([data-chosen='false']))) {
		background-color: var(--ui-accent-tint);
	}

	.table :global(tr[data-opens]) {
		--ui-table-hover: var(--ui-table-hover-opens);
		cursor: pointer;
	}

	/* As high as a row with buttons, also with the frames of its fields */
	.table :global(tr[data-fields] > td) {
		padding-top: 7px;
		padding-bottom: 7px;
	}

	/* Its fields and buttons are the row's height. The rules are the page's own colour: they part cells that are lit up. */
	.dense :global(td),
	.dense :global(tr[data-fields] > td) {
		padding-top: 1px;
		padding-bottom: 1px;
	}

	.dense :global(:is(td, th):not(:last-child)) {
		border-right: 1px solid var(--ui-ground, var(--ui-background));
	}

	/* What is lit up and passes below would show in the round corners. */
	.dense :global(th) {
		border-radius: 0;
	}

	/* The row that was moved last, see RowOrder. It stays in view below the titles. */
	.table :global(tr[data-moved='true']) {
		scroll-margin: calc(var(--ui-table-header-top) + 60px) 0 20px;
	}

	.table :global(tr[data-moved='true'] > :first-child) {
		box-shadow: inset 3px 0 var(--ui-accent-solid), inset 0 -1px var(--ui-table-line);
	}

	.table :global(tr[data-moved='true']:last-child > :first-child) {
		box-shadow: inset 3px 0 var(--ui-accent-solid);
	}

	/*
	 * Columns that stay when a wide table is moved sideways. What passes below them must not show through, and the colour of a row may be
	 * see-through: so there is the page's colour first, and what the cell and its row have lies on it.
	 */
	.table :global([data-stays]) {
		position: sticky;
	}

	.table :global(:where([data-stays])) {
		left: var(--stay-left, 0px);
	}

	/* A box to tick, and the column that stays beside it */
	.table :global([data-stays='tick']) {
		box-sizing: border-box;
		width: var(--ui-table-tick);
	}

	.table :global(:where([data-stays='tick'] + [data-stays])) {
		left: calc(var(--stay-left, 0px) + var(--ui-table-tick));
	}

	.table :global(th[data-stays]) {
		z-index: calc(var(--ui-z-titles) + 1);
	}

	.table :global(td[data-stays]) {
		z-index: 1;
	}

	.table :global(td:where([data-stays])) {
		background-color: inherit;
	}

	.table :global(td[data-stays]::before),
	.table :global(td[data-stays]::after) {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0;
		background: inherit;
		box-shadow: inherit;
	}

	.table :global(td[data-stays]::before) {
		z-index: -2;
		background: var(--ui-ground, var(--ui-background));
		box-shadow: none;
	}

	/* Totals that stay at the end of the page or list while the rows pass, as far from its edge as after the last row. */
	.table :global(tfoot[data-stays]) {
		position: sticky;
		z-index: var(--ui-z-titles);
		bottom: var(--stay-bottom, 0px);
	}

	.table :global(tfoot[data-stays] > tr > *) {
		top: auto;
		background-color: var(--ui-surface);
		color: var(--ui-text-strong);
	}

	.table :global(tfoot[data-stays] > tr > :not([data-stays])) {
		position: relative;
	}

	.table :global(tfoot[data-stays] > tr:not(:first-child) > *) {
		box-shadow: none;
	}

	/* Nothing passes below them, in the padding of the place. */
	.table :global(tfoot[data-stays] > tr:last-child > *::after) {
		content: '';
		position: absolute;
		top: 100%;
		right: 0;
		bottom: auto;
		left: 0;
		height: var(--edge-bottom, 0px);
		background: var(--ui-ground, var(--ui-background));
		box-shadow: none;
	}

	/* An image lies over whatever colour a row or a cell has of its own: it still tells what it means. */
	@media (hover: hover) {
		.table :global(tr:hover > td:not([data-empty])) {
			background-image: linear-gradient(var(--ui-table-hover), var(--ui-table-hover));
		}
	}

	.table :global(tr[data-opens]:has(:focus-visible) > td) { /* newer: the button in the row has its own ring in any case */
		background-image: linear-gradient(var(--ui-table-hover), var(--ui-table-hover));
	}

	/* A line behind the last of these columns, once something is below it */
	@supports (animation-timeline: scroll()) {
		.table :global([data-stays]:not(:has(+ [data-stays]))) { /* newer: without it there is no line */
			animation: edge linear both;
			animation-timeline: scroll(nearest inline);
			animation-range: 0 12px;
		}
	}

	@keyframes edge {
		from {
			border-right: 1px solid transparent;
		}

		to {
			border-right: 1px solid var(--ui-border);
		}
	}
</style>
