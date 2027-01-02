# BarList

Horizontal bar chart with values.

## Example

```svelte
<script lang="ts">
	import {BarList} from '@viancorp/ui';
</script>

<BarList
	format={value => `${Math.round(value * 100)} %`}
	headings={['2026', '2025']}
	items={[{label: 'Vinyl', value: .4, before: .3}, {label: 'Streaming', value: .6, before: .7}]}
	label="How people listen"
	max={1}
/>
```

## Props

<!-- props: BarListProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | Accessible name. |
| `items` | [`BarListItem`](#barlistitem)`[]` | **required** | Bars, in order. |
| `headings` | `string[]` | **required** | Column titles of the value and the comparison value. |
| `format` | `(value: number) => string` | page language | Number format. |
| `max` | `number` | `0` | End of the scale. Extended for larger values. |

| Event | Type | Description |
| --- | --- | --- |
| `onselect` | `(index: number) => void` | Called with the index of the clicked row. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<table>`.

<!-- end -->

### BarListItem

<!-- type: BarListItem -->

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | Name. |
| `value` | `number` \| `null` | **required** | Value. `null`: no value. |
| `before` | `number` \| `null` | | Comparison value, shown as a thin bar below. |
| `color` | [`Color`](shared.md#color) | | Colour of a square beside the name. |
| `muted` | `boolean` | | Dimmed. |

<!-- end -->

---

[All components](../README.md#components)
