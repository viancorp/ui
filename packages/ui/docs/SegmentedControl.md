# SegmentedControl

Single selection as a row of buttons.

## Example

```svelte
<script lang="ts">
	import {SegmentedControl} from '@viancorp/ui';

	let view = $state('covers');
</script>

<SegmentedControl bind:value={view} items={[{value: 'covers', label: 'Covers'}, {value: 'list', label: 'List'}]}/>
```

## Props

<!-- props: SegmentedControlProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | [`Choice`](shared.md#choice)`[]` | **required** | Options. |
| `value` | `string` \| `number` \| `null` | | Selected value. Bindable. |
| `size` | [`Size`](shared.md#size-and-length) | `'sm'` | Size. |
| `vertical` | `boolean` | `false` | Vertical layout. |
| `disabled` | `boolean` | `false` | Disables all options. |

| Event | Type | Description |
| --- | --- | --- |
| `onchange` | `(value: string \| number) => void` | Called with the new value. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

## Notes

- `p` has no effect.

---

[All components](../README.md#components)
