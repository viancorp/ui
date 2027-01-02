# Legend

Legend for colours and symbols.

## Example

```svelte
<script lang="ts">
	import {Legend, Swatch} from '@viancorp/ui';
</script>

<Legend>
	<Legend.Item label="Confirmed"><Swatch color="green"/></Legend.Item>
	<Legend.Item label="Closed"><Swatch hatched/></Legend.Item>
</Legend>
```

## Props

<!-- props: LegendProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `spacing` | [`Length`](shared.md#size-and-length) | `'md'` | Horizontal gap between items. |

| Snippet | Type | Description |
| --- | --- | --- |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<ul>`.

<!-- end -->

## Legend.Item

Sample and label.

<!-- props: LegendItemProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | Label. |

| Snippet | Type | Description |
| --- | --- | --- |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

Also: attributes of `<li>`.

<!-- end -->

---

[All components](../README.md#components)
