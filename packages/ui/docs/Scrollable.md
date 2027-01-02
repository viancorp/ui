# Scrollable

Scroll container.

## Example

```svelte
<script lang="ts">
	import {Scrollable, Text} from '@viancorp/ui';
</script>

<Scrollable height={300}>
	<Text>All that is higher than 300 pixels</Text>
</Scrollable>
```

## Props

<!-- props: ScrollableProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `noScrollbars` | `boolean` | `false` | Hides the scrollbars. |
| `sideways` | `boolean` | `false` | Horizontal scrolling. |
| `toEdge` | `boolean` | `false` | Extends to the edges of the page or window. |
| `fills` | `boolean` | `false` | Takes the remaining height of the page, full-screen window or `Stack fits`. |
| `height` | [`Length`](shared.md#size-and-length) \| `'auto'` | | Height. `auto`: height of the content. |
| `atLeast` | `number` | | Minimum height in pixels, at most 40vh. Only with `height="auto"` in a `Stack fits`. |

| Snippet | Type | Description |
| --- | --- | --- |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

## Notes

- Requires `height` or `fills`.
- With `fills`: direct child of a page, a full-screen window or a `Stack fits`. See [Layout](layout.md).

---

[All components](../README.md#components)
