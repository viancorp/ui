# ChipGroup

Multiple selection as chips.

## Example

```svelte
<script lang="ts">
	import {ChipGroup} from '@viancorp/ui';

	let formats = $state(['lp']);
</script>

<ChipGroup bind:value={formats} items={[{value: 'lp', label: 'LP'}, {value: 'cd', label: 'CD'}, {value: 'tape', label: 'Tape'}]} label="Formats"/>
```

## Props

<!-- props: ChipGroupProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | [`Choice`](shared.md#choice)`[]` | **required** | Options. |
| `value` | `(string \| number)[]` \| `null` | | Selected values. Bindable. |
| `color` | [`Color`](shared.md#color) | `'accent'` | Colour of selected chips. |
| `label` | `string` | | Label. |
| `size` | [`Size`](shared.md#size-and-length) | `'sm'` | Size. |
| `spacing` | [`Length`](shared.md#size-and-length) | | Gap between options. |
| `disabled` | `boolean` | `false` | Disables all options. |

| Event | Type | Description |
| --- | --- | --- |
| `onchange` | `(value: (string \| number)[]) => void` | Called with all selected values. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

---

[All components](../README.md#components)
