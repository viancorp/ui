# Tooltip

Tooltip on hover and focus.

## Example

```svelte
<script lang="ts">
	import {Button, Tooltip} from '@viancorp/ui';
</script>

<Tooltip label="Recorded in 1957" position="right">
	<Button color="gray">Blue Train</Button>
</Tooltip>
```

## Props

<!-- props: TooltipProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` \| `number` \| [`Snippet`](https://svelte.dev/docs/svelte/snippet) | **required** | Content. |
| `position` | `'top'` \| `'right'` \| `'bottom'` \| `'left'` | `'top'` | Preferred side. |
| `open` | `boolean` | | Controls visibility. Default: on hover and focus. |
| `disabled` | `boolean` | `false` | Disables the tooltip. |
| `gutter` | `number` | `5` | Distance in pixels. |
| `color` | [`Color`](shared.md#color) | | Background colour. |
| `allowPointerEvents` | `boolean` | `false` | Makes the tooltip clickable. |

| Snippet | Type | Description |
| --- | --- | --- |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

## Notes

- On touch screens only while touched.

---

[All components](../README.md#components)
