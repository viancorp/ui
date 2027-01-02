# Table

Table with sticky header.

## Example

```svelte
<script lang="ts">
	import {Button, Table} from '@viancorp/ui';

	const albums = [{id: 1, title: 'Blue Train', price: 28}, {id: 2, title: 'Time Out', price: 24}];
</script>

<Table>
	<thead>
		<tr><th>Album</th><th data-number>Price</th></tr>
	</thead>
	<tbody>
		{#each albums as {id, title, price} (id)}
			<tr data-opens onclick={() => console.log(id)}><td data-strong><Button variant="text">{title}</Button></td><td data-number>{price}</td></tr>
		{:else}
			<tr><td colspan={2} data-empty>No albums</td></tr>
		{/each}
	</tbody>
</Table>
```

## Props

<!-- props: TableProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dense` | `boolean` | `false` | Less padding and lines between columns. |
| `columns` | [`TableColumn`](#widths-of-columns)`[]` | | Fixed column widths. |
| `titleAlign` | `'top'` \| `'middle'` \| `'bottom'` | `'bottom'` | Vertical alignment of the header cells. |

| Snippet | Type | Description |
| --- | --- | --- |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<table>`.

<!-- end -->

## Table.Title

Column title that sorts on click: ascending, descending, off.

<!-- props: TableTitleProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `column` | `string` | **required** | Name of the column. |
| `value` | [`TableSort`](#tablesort) | | Sorted column and direction, shared by all titles of the table. `undefined`: not sorted. Bindable. |
| `label` | `string` | | Accessible name of a title without text. |

| Snippet | Type | Description |
| --- | --- | --- |
| `end` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content beside the button, e.g. a filter. |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

| Event | Type | Description |
| --- | --- | --- |
| `onchange` | `(value: TableSort \| undefined) => void` | Called with the new value. |

Also: attributes of `<th>`.

<!-- end -->

### TableSort

<!-- type: TableSort -->

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `column` | `string` | **required** | Name of the column. |
| `direction` | `'ascending'` \| `'descending'` | **required** | Direction. |

<!-- end -->

## Sorting

`RowSort` sorts rows that are completely loaded. Create it during component initialisation.

```svelte
<script lang="ts">
	import {RowSort, Table} from '@viancorp/ui';

	let albums = $state([{id: 1, title: 'Blue Train', sold: 28}, {id: 2, title: 'Time Out', sold: null}]);

	const sort = new RowSort({
		getRows: () => albums,
		getKey: ({id}) => id,
		columns: {title: ({title}) => title, sold: {by: ({sold}) => sold, empty: 'least'}},
	});
</script>

<Table>
	<thead>
		<tr>
			<Table.Title bind:value={sort.value} column="title">Album</Table.Title>
			<Table.Title bind:value={sort.value} column="sold" data-number>Sold</Table.Title>
		</tr>
	</thead>
	<tbody>
		{#each sort.rows as {id, title, sold} (id)}
			<tr><td>{title}</td><td data-number>{sold}</td></tr>
		{/each}
	</tbody>
</Table>
```

- Changed values do not move rows until the next click on a title. New rows are inserted in order.
- Rows with equal values keep the order of `getRows`.
- Sorted by a server: use `Table.Title` with `value` and `onchange`, without `RowSort`.

### RowSortOptions

<!-- type: RowSortOptions -->

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `getRows` | `() => Row[]` | **required** | All rows, in the order of the page. |
| `getKey` | `(row: Row) => string \| number` | **required** | Key of a row. |
| `columns` | `Record<string, SortColumn<Row>>` | **required** | For each column a function that returns the value of a row, or `{by, empty}`. |

<!-- end -->

### SortColumn

A function that returns the value of a row, or:

<!-- type: SortRule -->

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `by` | `(row: Row) => SortValue` | **required** | Value of a row. |
| `empty` | `'last'` \| `'least'` | | `last` (default): at the end in both directions. `least`: less than any other value. |

<!-- end -->

Values: `string`, `number`, `boolean`, `Date`. Empty: `null`, `undefined`, `''`, `NaN`. Numbers in text are compared as numbers.

## Attributes

| Attribute | Description |
| --- | --- |
| `<th data-number>`, `<td data-number>` | Right-aligned, no wrapping |
| `<tr data-opens>` | Clickable row: hover style only, add `onclick` and a button for the keyboard |
| `<tr data-strong>`, `<td data-strong>` | Strong text colour |
| `<tr data-faded>`, `<td data-faded>` | Dimmed text colour |
| `<tr data-chosen>` | Selected row |
| `<tr data-moved={order.isMoved(key)}>` | Row moved last, see [RowPlace](RowPlace.md) |
| `<tr data-fields>` | Editable row, see [Editable rows](#editable-rows) |
| `<th data-stays>`, `<td data-stays>` | Sticky column |
| `<th data-stays="tick">`, `<td data-stays="tick">` | Sticky first column with a checkbox |
| `<tfoot data-stays>` | Sticky footer |
| `<td data-empty>` | Text of an empty table |

## Colours of rows

`style:background-color` on a `<tr>` or `<td>`, e.g. with a tint of the palette. The hover style is drawn over it.

```svelte
<tr style:background-color={isLate ? 'var(--ui-yellow-tint)' : undefined}>...</tr>
```

## Widths of columns

Values of `columns`:

| Value | Description |
| --- | --- |
| `110` | Pixels |
| `'30%'` | Any CSS length |
| `'auto'` | Remaining width |
| `{atLeast: 120}` | Remaining width with a minimum |

Wide tables: wrap them in a `Scrollable sideways`.

```svelte
<Scrollable sideways height={400}>
	<Table columns={[110, ...people.map(() => ({atLeast: 120}))]}>...</Table>
</Scrollable>
```

## Editable rows

Fields in an element with `data-fields` look like text until hovered or focused. In `RowText` and `NumberInput`, Enter saves and Escape cancels. Use `aria-label` instead of `label`.

```svelte
<tr data-fields>
	<td><RowText aria-label="Title" onchange={title => save({title})} value={album.title}/></td>
	<td data-number><NumberInput aria-label="Price" buttons="none" format={euros} onchange={price => save({price})} value={album.price}/></td>
</tr>
```

| Attribute or variable | Description |
| --- | --- |
| `data-fields="shown"` | Always shows the field borders |
| `<button data-field>` | Aligns a custom element with the fields |
| `<div data-field="group">` | Groups several fields in one border |
| `--ui-row-field-rest` | Background while not hovered |
| `--ui-row-field-line` | Border while not hovered |
| `--ui-row-field-arrows` | `flex`: shows the arrows while not hovered |
| `--ui-row-field-space` | Space between text and border |

## Notes

- Write `<thead>` and `<tbody>` explicitly.

---

[All components](../README.md#components)
