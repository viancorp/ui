# Stack

Vertical layout.

## Example

```svelte
<script lang="ts">
	import {Stack, Text} from '@viancorp/ui';
</script>

<Stack spacing="xs">
	<Text>Blue Train</Text>
	<Text>Kind of Blue</Text>
</Stack>
```

## Props

<!-- props: StackProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `spacing` | [`Length`](shared.md#size-and-length) | `'md'` | Gap. With `fits`: `--ui-gap`. |
| `align` | `string` | `'stretch'` | Horizontal alignment, as `align-items`. |
| `justify` | `string` | `'center'` | Vertical alignment, as `justify-content`. With `fits`: `flex-start`. |
| `fits` | `boolean` | `false` | Takes the height of the page or window. |

| Snippet | Type | Description |
| --- | --- | --- |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

## Notes

- With `fits`: no siblings except a `TopBar` before it. See [Layout](layout.md).

---

[All components](../README.md#components)
