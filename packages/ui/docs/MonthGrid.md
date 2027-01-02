# MonthGrid

Month view with custom content per day.

## Example

```svelte
<script lang="ts">
	import {DateSwitch, MonthGrid} from '@viancorp/ui';

	let month = $state(new Date());

	const concerts = [{id: 1, name: 'Trio', day: 12, isOpen: false}, {id: 2, name: 'Quartet', day: 20, isOpen: true}];
</script>

<DateSwitch bind:value={month} unit="month"/>

<MonthGrid bind:month getState={date => ({hatched: date.getDay() === 1, note: date.getDay() === 1 ? 'Closed' : undefined})} lines={3}>
	{#snippet day(date)}
		{#each concerts.filter(concert => concert.day === date.getDate()) as {id, name, isOpen} (id)}
			<MonthGrid.Item label={name} note={isOpen ? 'not confirmed' : undefined} variant={isOpen ? 'outline' : 'filled'}/>
		{/each}
	{/snippet}
</MonthGrid>
```

## Props

<!-- props: MonthGridProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `month` | `Date` | **required** | Any day of the month. Bindable. |
| `getState` | `(date: Date) => MonthDayState \| undefined` | | State of a day. |
| `adds` | `boolean` | `false` | Plus icon on hover. Requires `onselect`. Not on phones. |
| `loading` | `boolean` | `false` | Shows placeholders instead of items. |
| `lines` | `number` | `2` | Number of items that fit in a day. |
| `fills` | `boolean` | `false` | Takes the remaining height of the page, full-screen window or `Stack fits`. |
| `today` | `Date` | today | Day marked as today. |
| `locale` | `string` | page language | Language of month and day names. |
| `checkMove` | `(key: string, to: Date, from: Date) => boolean \| string \| string[]` | | Whether an item can be moved to a day. Text: allowed, with a warning. |

| Snippet | Type | Description |
| --- | --- | --- |
| `day` | [`Snippet`](https://svelte.dev/docs/svelte/snippet)`<[date: Date]>` | Content of a day, `MonthGrid.Item` elements. |

| Event | Type | Description |
| --- | --- | --- |
| `onchange` | `(month: Date) => void` | Called with the first day of the new month. |
| `onselect` | `(date: Date, element: HTMLElement) => void` | Called with the clicked day and its element. |
| `onmove` | `(key: string, to: Date, from: Date) => unknown` | Called when an item is moved to another day. `false` or a rejected promise moves it back. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

### MonthDayState

<!-- type: MonthDayState -->

| Property | Type | Description |
| --- | --- | --- |
| `hatched` | `boolean` | Hatched background, e.g. for closed days. |
| `warning` | `boolean` | Warning icon and orange border. |
| `chosen` | `boolean` | Accent border. |
| `faded` | `boolean` | Dimmed. |
| `note` | `string` | Tooltip and accessible description. |

<!-- end -->

## MonthGrid.Item

Item in a day. Also usable as a sample in a [Legend](Legend.md).

<!-- props: MonthItemProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | Name. |
| `short` | `string` | | Short name for narrow days and phones. |
| `note` | `string` | | Tooltip and accessible description. |
| `key` | `string` | | Unique key within the day. Required for moving. |
| `color` | [`Color`](shared.md#color) | | Colour. Default: gray. |
| `variant` | `'filled'` \| `'light'` \| `'outline'` \| `'subtle'` | `'filled'` | Style. |

| Event | Type | Description |
| --- | --- | --- |
| `onclick` | `(event: MouseEvent) => void` | Called on click. |
| `onremove` | `() => void` | Called on removal. Shows a remove button on hover. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<span>`.

<!-- end -->

## Moving items

Requires `onmove` on the grid and `key` on the item. Works with mouse, touch (long press) and keyboard (Space, arrow keys, Enter).

```svelte
<MonthGrid
	bind:month
	checkMove={(key, to) => {
		if (isClosed(to)) return false;
		return concertsOn(to).map(({name}) => `Same day: ${name}`);
	}}
	onmove={(key, to, from) => save(key, to, from)}
>
	{#snippet day(date)}
		{#each concertsOn(date) as {id, name} (id)}<MonthGrid.Item key={id} label={name}/>{/each}
	{/snippet}
</MonthGrid>
```

To move an item to another month, hold it over a button of a [DateSwitch](DateSwitch.md) with `unit="month"`.

---

[All components](../README.md#components)
