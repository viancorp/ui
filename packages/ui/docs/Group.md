# Group

Horizontal layout, wraps.

## Example

```svelte
<script lang="ts">
	import {Button, Group} from '@viancorp/ui';
</script>

<Group position="right">
	<Button color="gray">Cancel</Button>
	<Button>Save</Button>
</Group>
```

## Props

<!-- props: GroupProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `'left'` \| `'center'` \| `'right'` \| `'apart'` | `'left'` | Horizontal alignment. |
| `align` | `string` | `'center'` | Vertical alignment, as `align-items`. |
| `spacing` | [`Length`](shared.md#size-and-length) | `'md'` | Gap. |
| `rowSpacing` | [`Length`](shared.md#size-and-length) | | Gap between rows. Default: `spacing`. |
| `grow` | `boolean` | `false` | Equal widths, full width in total. |
| `noWrap` | `boolean` | `false` | Disables wrapping. |

| Snippet | Type | Description |
| --- | --- | --- |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

---

[All components](../README.md#components)
